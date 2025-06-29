import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

const customerSchema = z.object({
  code: z.string().min(1, "Code is required"),
  customerName: z.string().min(1, "Customer name is required"),
  account: z.string().min(1, "Account is required"),
  createAssociatedAccount: z.boolean().optional(),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Valid email is required").optional(),
  vatRegistrationNumber: z.string().optional(),
  openingBalance: z.string().optional(),
  // Billing Address
  streetName: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

export default function CustomerCreate() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      code: "22",
      account: "Accounts Receivables",
      phone: "Saudi Arabia (السعودية) (+966)",
      createAssociatedAccount: false,
    },
  });

  const onSubmit = async (data: CustomerFormData) => {
    setIsLoading(true);
    try {
      console.log("Customer data:", data);
      // TODO: Implement customer creation API call
    } catch (error) {
      console.error("Error creating customer:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/sales/customers">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>{t('Sales')} / {t('Customers')} / {t('Create')}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Save className="w-4 h-4 mr-2" />
              {t('Save')}
            </Button>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Thu, 6:41 AM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Customer Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('Customer Details')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  {/* Code */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="code">
                        {t('Code')} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="code"
                        {...form.register("code")}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {/* Customer Name */}
                  <div>
                    <Label htmlFor="customerName">
                      {t('Customer Name')} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="customerName"
                      {...form.register("customerName")}
                      className="mt-1"
                    />
                  </div>

                  {/* Account */}
                  <div>
                    <Label htmlFor="account">{t('Account')}</Label>
                    <Select value={form.watch("account")} onValueChange={(value) => form.setValue("account", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Accounts Receivables">Accounts Receivables</SelectItem>
                        <SelectItem value="Other Account">Other Account</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Create Associated Account */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="createAssociatedAccount"
                      checked={form.watch("createAssociatedAccount")}
                      onCheckedChange={(checked) => form.setValue("createAssociatedAccount", checked as boolean)}
                    />
                    <Label htmlFor="createAssociatedAccount" className="text-sm">
                      {t('Create associated account in Chart of Accounts')}
                    </Label>
                  </div>

                  {/* Phone */}
                  <div>
                    <Label htmlFor="phone">{t('Phone')}</Label>
                    <Select value={form.watch("phone")} onValueChange={(value) => form.setValue("phone", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Saudi Arabia (السعودية) (+966)">Saudi Arabia (السعودية) (+966)</SelectItem>
                        <SelectItem value="United States (+1)">United States (+1)</SelectItem>
                        <SelectItem value="United Kingdom (+44)">United Kingdom (+44)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Email */}
                  <div>
                    <Label htmlFor="email">{t('Email')}</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      className="mt-1"
                    />
                  </div>

                  {/* VAT Registration Number */}
                  <div>
                    <Label htmlFor="vatRegistrationNumber">{t('VAT Registration Number')}</Label>
                    <Input
                      id="vatRegistrationNumber"
                      {...form.register("vatRegistrationNumber")}
                      className="mt-1"
                    />
                  </div>

                  {/* Opening Balance */}
                  <div>
                    <Label htmlFor="openingBalance">{t('Opening Balance')}</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Input
                        id="openingBalance"
                        {...form.register("openingBalance")}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-500">ر.س</span>
                    </div>
                  </div>

                  {/* Add Your Custom Fields Button */}
                  <Button type="button" variant="outline" className="w-full">
                    <span className="text-blue-500">+ {t('Add Your Custom Fields')}</span>
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Billing Address */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('Billing Address')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="streetName">{t('Street Name')}</Label>
                  <Input
                    id="streetName"
                    {...form.register("streetName")}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="city">{t('City')}</Label>
                  <Input
                    id="city"
                    {...form.register("city")}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="country">{t('Country')}</Label>
                  <Input
                    id="country"
                    {...form.register("country")}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="postalCode">{t('Postal Code')}</Label>
                  <Input
                    id="postalCode"
                    {...form.register("postalCode")}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            {t('Value of Money')} - {t('All rights reserved © 2025 VoM')}
          </p>
        </div>
      </div>
    </div>
  );
}