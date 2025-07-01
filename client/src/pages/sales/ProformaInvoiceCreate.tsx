import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Sidebar } from "@/components/Sidebar";
import { ArrowLeft, Calendar as CalendarIcon, Plus, Trash2, ChevronDown } from "lucide-react";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { FileUpload } from "@/components/ui/file-upload";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { insertProformaInvoiceSchema } from "@shared/schema";
import type { Customer } from "@shared/schema";
import { z } from "zod";

const proformaInvoiceFormSchema = insertProformaInvoiceSchema.extend({
  items: z.array(z.object({
    product: z.string().min(1, "Product is required"),
    qty: z.number().min(0.01, "Quantity must be greater than 0"),
    unitPrice: z.string().min(1, "Unit price is required"),
    vatPercent: z.string().default("15"),
    vatValue: z.string().default("0"),
    amount: z.string().default("0"),
  })).min(1, "At least one item is required"),
  termsAndConditions: z.string().optional(),
  notes: z.string().optional(),
});

type ProformaInvoiceFormData = z.infer<typeof proformaInvoiceFormSchema>;

interface ProformaInvoiceCreateProps {
  onLogout: () => void;
}

export default function ProformaInvoiceCreate({ onLogout }: ProformaInvoiceCreateProps) {
  const { t, language, isRTL } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [termsExpanded, setTermsExpanded] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [attachmentsExpanded, setAttachmentsExpanded] = useState(false);
  const [termsContent, setTermsContent] = useState("");
  const [notesContent, setNotesContent] = useState("");

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
    retry: false,
  });

  const { data: nextReference } = useQuery<{ reference: string }>({
    queryKey: ["/api/proforma-invoices/next-reference"],
    retry: false,
  });

  const form = useForm<ProformaInvoiceFormData>({
    resolver: zodResolver(proformaInvoiceFormSchema),
    defaultValues: {
      referenceId: "",
      customerId: "",
      description: "",
      issueDate: new Date(),
      termsAndConditions: "",
      notes: "",
      items: [
        {
          product: "",
          qty: 1,
          unitPrice: "0",
          vatPercent: "15",
          vatValue: "0",
          amount: "0",
        }
      ],
      discountPercent: "0",
      vatPercent: "15",
      subtotal: "0",
      discount: "0",
      vatAmount: "0",
      totalAmount: "0",
      status: "draft",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = form.watch("items");
  const watchedDiscountPercent = form.watch("discountPercent");

  useEffect(() => {
    if (nextReference?.reference) {
      form.setValue("referenceId", nextReference.reference);
    }
  }, [nextReference, form]);

  useEffect(() => {
    calculateTotals();
  }, [watchedItems, watchedDiscountPercent]);

  const calculateTotals = () => {
    let subtotal = 0;
    let totalVat = 0;

    const items = form.getValues("items");
    
    items.forEach((item, index) => {
      const qty = Number(item.qty) || 0;
      const unitPrice = parseFloat(item.unitPrice || "0") || 0;
      const vatPercent = parseFloat(item.vatPercent || "15") || 15;
      
      const amount = qty * unitPrice;
      const vatValue = (amount * vatPercent) / 100;
      
      subtotal += amount;
      totalVat += vatValue;

      // Update individual item calculations
      form.setValue(`items.${index}.amount`, amount.toFixed(2));
      form.setValue(`items.${index}.vatValue`, vatValue.toFixed(2));
    });

    const discountPercent = parseFloat(form.getValues("discountPercent") || "0") || 0;
    const discount = (subtotal * discountPercent) / 100;
    const total = subtotal - discount + totalVat;

    form.setValue("subtotal", subtotal.toFixed(2));
    form.setValue("discount", discount.toFixed(2));
    form.setValue("vatAmount", totalVat.toFixed(2));
    form.setValue("totalAmount", total.toFixed(2));
  };

  const createProformaInvoiceMutation = useMutation({
    mutationFn: async (data: ProformaInvoiceFormData) => {
      await apiRequest("/api/proforma-invoices", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proforma-invoices"] });
      toast({
        title: t("Success"),
        description: t("Proforma invoice created successfully"),
      });
      setLocation("/sales/proforma-invoices");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t("Error"),
        description: t("Failed to create proforma invoice"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProformaInvoiceFormData) => {
    createProformaInvoiceMutation.mutate(data);
  };

  const handleCustomerChange = (customerId: string) => {
    const customer = (customers as Customer[]).find((c: Customer) => c.id === customerId);
    setSelectedCustomer(customer || null);
    form.setValue("customerId", customerId);
  };

  const addNewItem = () => {
    append({
      product: "",
      qty: 1,
      unitPrice: "0",
      vatPercent: "15",
      vatValue: "0",
      amount: "0",
    });
  };

  const clearAllItems = () => {
    form.setValue("items", [
      {
        product: "",
        qty: 1,
        unitPrice: "0",
        vatPercent: "15",
        vatValue: "0",
        amount: "0",
      }
    ]);
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="flex">
        <Sidebar onLogout={onLogout} />
        
        <div className="flex-1 p-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <span className="text-teal-600">{t('Sales')}</span>
              <span className="mx-2">/</span>
              <span className="text-teal-600">{t('Proforma invoices')}</span>
              <span className="mx-2">/</span>
              <span>{t('Create Proforma Invoice')}</span>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/sales/proforma-invoices")}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-2xl font-semibold text-gray-900">
                {t('Create Proforma Invoice')}
              </h1>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('Proforma Invoice Details')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="referenceId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('Reference ID')}</FormLabel>
                              <FormControl>
                                <Input {...field} readOnly className="bg-gray-50" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="issueDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('Issue Date')}</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "dd-MM-yyyy")
                                      ) : (
                                        <span>{t('Pick a date')}</span>
                                      )}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('Description')} ({t('optional')})</FormLabel>
                            <FormControl>
                              <Textarea {...field} value={field.value || ""} rows={4} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="customerId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('Customer')}</FormLabel>
                            <Select onValueChange={handleCustomerChange} value={field.value || ""}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('Please select customer')} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {customers.map((customer: Customer) => (
                                  <SelectItem key={customer.id} value={customer.id}>
                                    {customer.customerName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  {/* Items Table */}
                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-8">#</TableHead>
                              <TableHead className="min-w-40">{t('Products / Services')}</TableHead>
                              <TableHead className="w-20">{t('Qty')}</TableHead>
                              <TableHead className="w-24">{t('Unit Price')}</TableHead>
                              <TableHead className="w-20">{t('Vat %')}</TableHead>
                              <TableHead className="w-24">{t('Vat Value')}</TableHead>
                              <TableHead className="w-24">{t('Amount')}</TableHead>
                              <TableHead className="w-12"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {fields.map((field, index) => (
                              <TableRow key={field.id}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.product`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input {...field} placeholder={t('Select product/service')} />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.qty`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          {...field}
                                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                        />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.unitPrice`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          {...field}
                                        />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.vatPercent`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          {...field}
                                        />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.vatValue`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input {...field} readOnly className="bg-gray-50" />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <FormField
                                    control={form.control}
                                    name={`items.${index}.amount`}
                                    render={({ field }) => (
                                      <FormControl>
                                        <Input {...field} readOnly className="bg-gray-50" />
                                      </FormControl>
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  {fields.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => remove(index)}
                                    >
                                      <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="p-4 border-t flex gap-2">
                        <Button type="button" variant="outline" onClick={addNewItem}>
                          <Plus className="w-4 h-4 mr-2" />
                          {t('Add new record')}
                        </Button>
                        <Button type="button" variant="outline" onClick={clearAllItems}>
                          {t('Clear all')}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Collapsible Sections */}
                  <div className="space-y-4">
                    {/* Terms and Conditions */}
                    <Card>
                      <Collapsible open={termsExpanded} onOpenChange={setTermsExpanded}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" className="w-full justify-between p-4">
                            <span className="font-semibold">{t('Terms and Conditions')}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${termsExpanded ? 'rotate-180' : ''}`} />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <RichTextEditor
                              content={termsContent}
                              onChange={(content) => {
                                setTermsContent(content);
                                form.setValue("termsAndConditions", content);
                              }}
                              placeholder={t('Enter terms and conditions')}
                            />
                          </CardContent>
                        </CollapsibleContent>
                      </Collapsible>
                    </Card>

                    {/* Notes */}
                    <Card>
                      <Collapsible open={notesExpanded} onOpenChange={setNotesExpanded}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" className="w-full justify-between p-4">
                            <span className="font-semibold">{t('Notes')}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${notesExpanded ? 'rotate-180' : ''}`} />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <RichTextEditor
                              content={notesContent}
                              onChange={(content) => {
                                setNotesContent(content);
                                form.setValue("notes", content);
                              }}
                              placeholder={t('Enter additional notes')}
                            />
                          </CardContent>
                        </CollapsibleContent>
                      </Collapsible>
                    </Card>

                    {/* Attachments */}
                    <Card>
                      <Collapsible open={attachmentsExpanded} onOpenChange={setAttachmentsExpanded}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" className="w-full justify-between p-4">
                            <span className="font-semibold">{t('Attachments')}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${attachmentsExpanded ? 'rotate-180' : ''}`} />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <FileUpload
                              onFileSelect={(files) => {
                                if (files) {
                                  console.log("Selected files:", Array.from(files).map(f => f.name));
                                  // TODO: Handle file upload
                                }
                              }}
                              multiple={true}
                              maxSize={30}
                            />
                          </CardContent>
                        </CollapsibleContent>
                      </Collapsible>
                    </Card>
                  </div>
                </div>

                {/* Customer Details & Totals */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('Customer Details')}:</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedCustomer ? (
                        <div className="space-y-2">
                          <div>
                            <strong>{t('Phone')}:</strong>
                            <div className="text-sm text-gray-600">{selectedCustomer.phone || "N/A"}</div>
                          </div>
                          <div>
                            <strong>{t('Email')}:</strong>
                            <div className="text-sm text-gray-600">{selectedCustomer.email || "N/A"}</div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">
                          {t('Select a customer to view details')}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>{t('Terms Exclusive')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Select defaultValue="terms-exclusive">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="terms-exclusive">{t('Terms Exclusive')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>

                  {/* Totals */}
                  <Card>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>{t('Gross')}:</span>
                        <span>{form.watch("subtotal") || "0.00"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t('Vat %')}:</span>
                        <span>{form.watch("vatAmount") || "0.00"}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2 font-bold">
                        <span>{t('Total Amount')}:</span>
                        <span>{form.watch("totalAmount") || "0.00"} R</span>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      className="flex-1 bg-teal-600 hover:bg-teal-700"
                      disabled={createProformaInvoiceMutation.isPending}
                    >
                      {createProformaInvoiceMutation.isPending ? t('Creating...') : t('Create')}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setLocation("/sales/proforma-invoices")}
                    >
                      {t('Cancel')}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}