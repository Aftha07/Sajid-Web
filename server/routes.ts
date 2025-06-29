import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  companyLoginSchema, 
  insertCustomerSchema,
  type CompanyLoginData,
  type Customer,
  type InsertCustomer 
} from "@shared/schema";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Company authentication routes
  app.post('/api/auth/company/login', async (req, res) => {
    try {
      const loginData = companyLoginSchema.parse(req.body);
      
      // TODO: Verify reCAPTCHA token
      // const isRecaptchaValid = await verifyRecaptcha(loginData.recaptchaToken);
      // if (!isRecaptchaValid) {
      //   return res.status(400).json({ message: "reCAPTCHA verification failed" });
      // }

      const user = await storage.getCompanyUserByEmail(loginData.email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Set session
      (req.session as any).companyUser = {
        id: user.id,
        email: user.email,
        companyId: user.companyId,
        companyName: user.companyName,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      res.json({
        user: {
          id: user.id,
          email: user.email,
          companyId: user.companyId,
          companyName: user.companyName,
          firstName: user.firstName,
          lastName: user.lastName,
        }
      });
    } catch (error) {
      console.error("Company login error:", error);
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post('/api/auth/company/logout', (req, res) => {
    (req.session as any).companyUser = null;
    res.json({ message: "Logged out successfully" });
  });

  app.get('/api/auth/company/user', (req, res) => {
    const companyUser = (req.session as any).companyUser;
    if (!companyUser) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json(companyUser);
  });

  // Protected routes
  const requireAuth = (req: any, res: any, next: any) => {
    const companyUser = (req.session as any).companyUser;
    const replitUser = req.user;
    
    if (!companyUser && !replitUser) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    req.currentUser = companyUser || replitUser;
    req.isCompanyUser = !!companyUser;
    next();
  };

  // Dashboard statistics
  app.get('/api/dashboard/stats', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const stats = await storage.getFinancialStats(userId, req.isCompanyUser);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Invoice routes
  app.get('/api/invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const invoices = await storage.getInvoices(userId, req.isCompanyUser);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post('/api/invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const invoiceData = {
        ...req.body,
        id: nanoid(),
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
        invoiceNumber: `INV-${new Date().getFullYear()}-${nanoid(6)}`,
        qrCode: generateQRCode(req.body), // TODO: Implement QR code generation
      };
      
      const invoice = await storage.createInvoice(invoiceData);
      res.json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  // Expense routes
  app.get('/api/expenses', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const expenses = await storage.getExpenses(userId, req.isCompanyUser);
      res.json(expenses);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post('/api/expenses', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const expenseData = {
        ...req.body,
        id: nanoid(),
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
      };
      
      const expense = await storage.createExpense(expenseData);
      res.json(expense);
    } catch (error) {
      console.error("Error creating expense:", error);
      res.status(500).json({ message: "Failed to create expense" });
    }
  });

  // Customer routes
  app.get('/api/customers', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const customers = await storage.getCustomers(userId, req.isCompanyUser);
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get('/api/customers/total-outstanding', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const totalOutstanding = await storage.getTotalOutstanding(userId, req.isCompanyUser);
      res.json({ totalOutstanding });
    } catch (error) {
      console.error("Error fetching total outstanding:", error);
      res.status(500).json({ message: "Failed to fetch total outstanding" });
    }
  });

  app.get('/api/customers/next-code', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const nextCode = await storage.getNextCustomerCode(userId, req.isCompanyUser);
      res.json({ code: nextCode });
    } catch (error) {
      console.error("Error getting next customer code:", error);
      res.status(500).json({ message: "Failed to get next customer code" });
    }
  });

  app.get('/api/customers/:id', requireAuth, async (req: any, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      console.error("Error fetching customer:", error);
      res.status(500).json({ message: "Failed to fetch customer" });
    }
  });

  app.post('/api/customers', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      const customerData: InsertCustomer = {
        ...validatedData,
        id: nanoid(),
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
      };
      
      const customer = await storage.createCustomer(customerData);
      res.json(customer);
    } catch (error) {
      console.error("Error creating customer:", error);
      res.status(500).json({ message: "Failed to create customer" });
    }
  });

  app.put('/api/customers/:id', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      res.json(customer);
    } catch (error) {
      console.error("Error updating customer:", error);
      res.status(500).json({ message: "Failed to update customer" });
    }
  });

  app.delete('/api/customers/:id', requireAuth, async (req: any, res) => {
    try {
      await storage.deleteCustomer(req.params.id);
      res.json({ message: "Customer deleted successfully" });
    } catch (error) {
      console.error("Error deleting customer:", error);
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });

  // Initialize sample data (for demo purposes)
  app.post('/api/init-sample-data', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      const sampleCustomers = [
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "1",
          customerName: "Abdullah R. Khalifa & Sons Company",
          email: null,
          phone: null,
          account: "Accounts Receivables",
          vatRegistrationNumber: null,
          openingBalance: "10000.00",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "2",
          customerName: "Abdullah R. Khalifa & Sons Company",
          email: null,
          phone: null,
          account: "Accounts Receivables",
          vatRegistrationNumber: null,
          openingBalance: "16670.08",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "3",
          customerName: "Effective Solution Contracting Est.",
          email: null,
          phone: null,
          account: "Customer",
          vatRegistrationNumber: null,
          openingBalance: "34145.15",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "4",
          customerName: "Ahmad Yousef Al Najeeb Trading Est.",
          email: null,
          phone: null,
          account: "Customer",
          vatRegistrationNumber: null,
          openingBalance: "7532.50",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "5",
          customerName: "Gio Systems Saudi Arabia Company",
          email: null,
          phone: null,
          account: "Customer",
          vatRegistrationNumber: null,
          openingBalance: "232121.92",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "6",
          customerName: "YES YES TECH INDUSTRIAL SERVICES CO. LTD",
          email: null,
          phone: null,
          account: "Customer",
          vatRegistrationNumber: null,
          openingBalance: "0.00",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "7",
          customerName: "شركة يوسف مصدق الدحوم الدحوم المحدودة",
          email: null,
          phone: "09986-233174057",
          account: "Accounts Receivables",
          vatRegistrationNumber: null,
          openingBalance: "109394.17",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          code: "8",
          customerName: "Oil Events Saudi Co. Ltd. One Person Company",
          email: null,
          phone: null,
          account: "Accounts Receivables",
          vatRegistrationNumber: null,
          openingBalance: "0.00",
          streetName: null,
          city: null,
          country: null,
          postalCode: null,
          status: "active",
        }
      ];

      for (const customerData of sampleCustomers) {
        await storage.createCustomer(customerData as InsertCustomer);
      }
      
      res.json({ message: "Sample data initialized successfully", count: sampleCustomers.length });
    } catch (error) {
      console.error("Error initializing sample data:", error);
      res.status(500).json({ message: "Failed to initialize sample data" });
    }
  });

  // Quotation routes
  app.get('/api/quotations', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const quotations = await storage.getQuotations(userId, req.isCompanyUser);
      res.json(quotations);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      res.status(500).json({ message: "Failed to fetch quotations" });
    }
  });

  app.get('/api/quotations/next-reference', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const nextReference = await storage.getNextQuotationReference(userId, req.isCompanyUser);
      res.json({ reference: nextReference });
    } catch (error) {
      console.error("Error getting next quotation reference:", error);
      res.status(500).json({ message: "Failed to get next quotation reference" });
    }
  });

  app.get('/api/quotations/:id', requireAuth, async (req: any, res) => {
    try {
      const quotation = await storage.getQuotation(req.params.id);
      if (!quotation) {
        return res.status(404).json({ message: "Quotation not found" });
      }
      res.json(quotation);
    } catch (error) {
      console.error("Error fetching quotation:", error);
      res.status(500).json({ message: "Failed to fetch quotation" });
    }
  });

  app.post('/api/quotations', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const quotationData = {
        ...req.body,
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
      };
      
      const quotation = await storage.createQuotation(quotationData);
      res.json(quotation);
    } catch (error) {
      console.error("Error creating quotation:", error);
      res.status(500).json({ message: "Failed to create quotation" });
    }
  });

  app.put('/api/quotations/:id', requireAuth, async (req: any, res) => {
    try {
      const quotation = await storage.updateQuotation(req.params.id, req.body);
      res.json(quotation);
    } catch (error) {
      console.error("Error updating quotation:", error);
      res.status(500).json({ message: "Failed to update quotation" });
    }
  });

  app.delete('/api/quotations/:id', requireAuth, async (req: any, res) => {
    try {
      await storage.deleteQuotation(req.params.id);
      res.json({ message: "Quotation deleted successfully" });
    } catch (error) {
      console.error("Error deleting quotation:", error);
      res.status(500).json({ message: "Failed to delete quotation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function generateQRCode(invoiceData: any): string {
  // TODO: Implement ZATCA-compliant QR code generation
  // This should generate a QR code with invoice details for ZATCA compliance
  return `QR-${nanoid()}`;
}
