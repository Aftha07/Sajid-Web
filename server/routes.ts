import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { 
  companyLoginSchema, 
  insertCustomerSchema,
  insertProformaInvoiceSchema,
  insertInvoiceSchema,
  insertProductSchema,
  generalSettings,
  accountingSettings,
  type CompanyLoginData,
  type Customer,
  type InsertProduct,
  type InsertCustomer,
  type InsertProformaInvoice,
  type InsertInvoice,
  type Invoice,
  type GeneralSettings,
  type InsertGeneralSettings,
  type AccountingSettings,
  type InsertAccountingSettings
} from "@shared/schema";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const storage_config = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_config,
  limits: {
    fileSize: 30 * 1024 * 1024, // 30MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Static files middleware for serving uploaded files
  app.use('/uploads', (req, res, next) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    return require('express').static(uploadPath)(req, res, next);
  });

  // File upload endpoint
  app.post('/api/upload', upload.array('attachments', 10), (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ message: 'No files uploaded' });
      }

      const uploadedFiles = req.files.map(file => ({
        originalName: file.originalname,
        filename: file.filename,
        path: `/uploads/${file.filename}`,
        size: file.size,
        mimetype: file.mimetype
      }));

      res.json({ 
        message: 'Files uploaded successfully',
        files: uploadedFiles 
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Upload failed' });
    }
  });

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

  // Proforma Invoice routes
  app.get('/api/proforma-invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const proformaInvoices = await storage.getProformaInvoices(userId, req.isCompanyUser);
      res.json(proformaInvoices);
    } catch (error) {
      console.error("Error fetching proforma invoices:", error);
      res.status(500).json({ message: "Failed to fetch proforma invoices" });
    }
  });

  app.get('/api/proforma-invoices/next-reference', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const nextReference = await storage.getNextProformaInvoiceReference(userId, req.isCompanyUser);
      res.json({ reference: nextReference });
    } catch (error) {
      console.error("Error getting next proforma invoice reference:", error);
      res.status(500).json({ message: "Failed to get next proforma invoice reference" });
    }
  });

  app.get('/api/proforma-invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const proformaInvoice = await storage.getProformaInvoice(req.params.id);
      if (!proformaInvoice) {
        return res.status(404).json({ message: "Proforma invoice not found" });
      }
      res.json(proformaInvoice);
    } catch (error) {
      console.error("Error fetching proforma invoice:", error);
      res.status(500).json({ message: "Failed to fetch proforma invoice" });
    }
  });

  app.post('/api/proforma-invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const proformaInvoiceData = {
        ...req.body,
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
      };
      
      const proformaInvoice = await storage.createProformaInvoice(proformaInvoiceData);
      res.json(proformaInvoice);
    } catch (error) {
      console.error("Error creating proforma invoice:", error);
      res.status(500).json({ message: "Failed to create proforma invoice" });
    }
  });

  app.put('/api/proforma-invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const proformaInvoice = await storage.updateProformaInvoice(req.params.id, req.body);
      res.json(proformaInvoice);
    } catch (error) {
      console.error("Error updating proforma invoice:", error);
      res.status(500).json({ message: "Failed to update proforma invoice" });
    }
  });

  app.delete('/api/proforma-invoices/:id', requireAuth, async (req: any, res) => {
    try {
      await storage.deleteProformaInvoice(req.params.id);
      res.json({ message: "Proforma invoice deleted successfully" });
    } catch (error) {
      console.error("Error deleting proforma invoice:", error);
      res.status(500).json({ message: "Failed to delete proforma invoice" });
    }
  });

  // Initialize sample proforma invoices
  app.post('/api/init-sample-proforma-invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      // Get customers for the user
      const customers = await storage.getCustomers(userId, req.isCompanyUser);
      if (customers.length === 0) {
        return res.status(400).json({ message: "No customers found. Please create customers first." });
      }

      const sampleProformaInvoices = [
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          referenceId: "PROFORMA0001",
          customerId: customers[0].id,
          description: "YES YES TECHNICAL SERVICES CO LTD شركة يسس يسس للخدمات التقنية المحدودة",
          issueDate: new Date("2023-10-19"),
          items: [
            {
              product: "Technical Consulting",
              qty: 10,
              unitPrice: "91.30",
              vatPercent: "15",
              vatValue: "136.95", 
              amount: "913.00"
            }
          ],
          subtotal: "913.00",
          discount: "0.00",
          discountPercent: "0.00",
          vatAmount: "136.95",
          vatPercent: "15.00",
          totalAmount: "1049.95",
          status: "sent",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          referenceId: "PROFORMA0002",
          customerId: customers[Math.min(1, customers.length - 1)].id,
          description: "Lac Systems Saudi Arabia Company شركة لاك سيستمز السعودية المحدودة",
          issueDate: new Date("2023-10-19"),
          items: [
            {
              product: "Software License",
              qty: 5,
              unitPrice: "549.78",
              vatPercent: "15",
              vatValue: "412.34",
              amount: "2748.90"
            }
          ],
          subtotal: "2748.90",
          discount: "0.00",
          discountPercent: "0.00",
          vatAmount: "412.34",
          vatPercent: "15.00",
          totalAmount: "3161.24",
          status: "draft",
        },
        {
          id: nanoid(),
          companyUserId: req.isCompanyUser ? userId : null,
          replitUserId: req.isCompanyUser ? null : userId,
          referenceId: "PROFORMA0003",
          customerId: customers[Math.min(2, customers.length - 1)].id,
          description: "Lac Systems Saudi Arabia Company شركة لاك سيستمز السعودية المحدودة",
          issueDate: new Date("2023-10-27"),
          items: [
            {
              product: "Support Services", 
              qty: 12,
              unitPrice: "156.25",
              vatPercent: "15",
              vatValue: "281.25",
              amount: "1875.00"
            }
          ],
          subtotal: "1875.00",
          discount: "0.00",
          discountPercent: "0.00",
          vatAmount: "281.25",
          vatPercent: "15.00",
          totalAmount: "2156.25",
          status: "accepted",
        }
      ];

      for (const proformaInvoiceData of sampleProformaInvoices) {
        await storage.createProformaInvoice(proformaInvoiceData as InsertProformaInvoice);
      }
      
      res.json({ message: "Sample proforma invoices initialized successfully", count: sampleProformaInvoices.length });
    } catch (error) {
      console.error("Error initializing sample proforma invoices:", error);
      res.status(500).json({ message: "Failed to initialize sample proforma invoices" });
    }
  });

  // Invoice CRUD routes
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

  app.get('/api/invoices/next-reference', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const reference = await storage.getNextInvoiceReference(userId, req.isCompanyUser);
      res.json({ reference });
    } catch (error) {
      console.error("Error getting next invoice reference:", error);
      res.status(500).json({ message: "Failed to get next reference" });
    }
  });

  app.get('/api/invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      res.status(500).json({ message: "Failed to fetch invoice" });
    }
  });

  app.post('/api/invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      const invoiceData: InsertInvoice = {
        id: nanoid(),
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
        ...req.body,
      };

      const result = insertInvoiceSchema.safeParse(invoiceData);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: result.error.issues 
        });
      }

      const invoice = await storage.createInvoice(result.data);
      res.status(201).json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  app.put('/api/invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const result = insertInvoiceSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: result.error.issues 
        });
      }

      const invoice = await storage.updateInvoice(req.params.id, result.data);
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      res.status(500).json({ message: "Failed to update invoice" });
    }
  });

  app.delete('/api/invoices/:id', requireAuth, async (req: any, res) => {
    try {
      await storage.deleteInvoice(req.params.id);
      res.json({ message: "Invoice deleted successfully" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      res.status(500).json({ message: "Failed to delete invoice" });
    }
  });

  // Settings routes
  app.post('/api/settings/general', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      // Here you would save the settings to database
      // For now, we'll just return success
      const settingsData = {
        userId,
        isCompanyUser: req.isCompanyUser,
        ...req.body,
        updatedAt: new Date()
      };
      
      console.log("Saving general settings:", settingsData);
      
      res.json({ 
        message: "General settings saved successfully",
        data: settingsData
      });
    } catch (error) {
      console.error("Error saving general settings:", error);
      res.status(500).json({ message: "Failed to save general settings" });
    }
  });

  app.get('/api/settings/general', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      // Return default settings for now
      const defaultSettings = {
        companyNameArabic: "مؤسسة السيارة الثانية للمقاولات العامة",
        companyNameEnglish: "Second Support for General Cont. Est",
        vatName: "",
        vatNumber: "310183597800003",
        address: "P.O. Box 2017 - Al-Jubayl 31951 King Khalid IBn Abdulaziz St, Kingdom of Saudi Arabia",
        mobile: "530155514",
        country: "Saudi Arabia",
        language: "English",
        commercialNumber: "2055115472"
      };
      
      res.json(defaultSettings);
    } catch (error) {
      console.error("Error fetching general settings:", error);
      res.status(500).json({ message: "Failed to fetch general settings" });
    }
  });

  // Accounting settings routes
  app.post('/api/settings/accounting', requireAuth, async (req: any, res) => {
    try {
      await db.insert(accountingSettings).values({
        id: 'default',
        ...req.body,
        updatedAt: new Date()
      }).onConflictDoUpdate({
        target: accountingSettings.id,
        set: {
          ...req.body,
          updatedAt: new Date()
        }
      });
      
      res.json({ 
        message: "Accounting settings saved successfully"
      });
    } catch (error) {
      console.error("Error saving accounting settings:", error);
      res.status(500).json({ message: "Failed to save accounting settings" });
    }
  });

  app.get('/api/settings/accounting', requireAuth, async (req: any, res) => {
    try {
      const result = await db.select().from(accountingSettings).where(eq(accountingSettings.id, 'default')).limit(1);
      const settings = result[0] || {
        yearStartMonth: "January",
        yearStartDay: "1",
        defaultTaxRate: "Vat 15%",
        booksClosing: false,
        inventorySystem: "Periodic",
        closingDate: "2025-06-30",
        enableRetention: false
      };
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching accounting settings:", error);
      res.status(500).json({ message: "Failed to fetch accounting settings" });
    }
  });

  // Product routes
  app.get('/api/products', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      const products = await storage.getProducts(userId, req.isCompanyUser);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', requireAuth, async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', requireAuth, async (req: any, res) => {
    try {
      const userId = req.isCompanyUser ? req.currentUser.id : req.currentUser.claims.sub;
      
      // Get next product ID
      const nextProductId = await storage.getNextProductId(userId, req.isCompanyUser);
      
      const productData: InsertProduct = {
        ...insertProductSchema.parse(req.body),
        productId: nextProductId,
        companyUserId: req.isCompanyUser ? userId : null,
        replitUserId: req.isCompanyUser ? null : userId,
      };

      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.patch('/api/products/:id', requireAuth, async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete('/api/products/:id', requireAuth, async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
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
