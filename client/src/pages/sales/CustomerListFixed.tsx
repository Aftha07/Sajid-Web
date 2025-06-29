import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Plus, 
  Search, 
  Download, 
  Filter, 
  Printer,
  Eye, 
  Edit, 
  Trash2,
  Phone,
  Mail,
  MoreHorizontal,
  ArrowLeft,
  FileText,
  Copy
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { type Customer } from "@shared/schema";

interface CustomerListProps {
  onLogout: () => void;
}

export function CustomerList({ onLogout }: CustomerListProps) {
  const { t, language, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [entriesPerPage, setEntriesPerPage] = useState("10");

  // Fetch customers from the API
  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(num || 0);
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
    };
    
    return (
      <Badge className={`${statusColors[status as keyof typeof statusColors] || statusColors.active} px-2 py-1 text-xs font-medium rounded-full`}>
        {status === 'active' ? t('Active') : t('Inactive')}
      </Badge>
    );
  };

  const getAccountBadge = (account: string) => {
    const isReceivables = account === 'Accounts Receivables';
    return (
      <Badge className={`${isReceivables ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'} px-2 py-1 text-xs font-medium rounded-full`}>
        {isReceivables ? t('Accounts Receivables') : t('Customer')}
      </Badge>
    );
  };

  const filteredCustomers = customers.filter((customer: Customer) => {
    const matchesSearch = customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <div className="text-2xl font-bold text-gray-900">{t('Welcome')}</div>
              <div className="text-sm text-gray-500">{t('Last visit today 1 day ago')}</div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-3xl font-bold text-teal-600">VoM</div>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white px-6 py-3 border-b">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>{t('Sales')}</span>
          <span>/</span>
          <span className="text-teal-600 font-medium">{t('Customers')}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="border-gray-300">
              <FileText className="w-4 h-4 mr-2" />
              {t('Export')}
            </Button>
            <Button variant="outline" size="sm" className="border-gray-300">
              <Copy className="w-4 h-4 mr-2" />
              {t('Copy')}
            </Button>
            <Button variant="outline" size="sm" className="border-gray-300">
              <Printer className="w-4 h-4 mr-2" />
              {t('Print')}
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="border-gray-300">
              <Download className="w-4 h-4 mr-2" />
              {t('Import')}
            </Button>
            <Link href="/sales/customers/create">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                {t('Add Customer')}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-teal-600 px-6 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium">{t('Filter')}</h3>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{t('Show')}</span>
              <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-600">{t('entries')}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">{t('Search')}:</span>
            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
              placeholder={t('Search customers...')}
            />
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white px-6">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="text-gray-500">{t('Loading customers...')}</div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Customer Code')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Customer Name')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Mobile')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Account')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Opening Balance')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Status')}</th>
                    <th className="py-4 px-2 text-sm font-medium text-gray-700">{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.slice(0, parseInt(entriesPerPage)).map((customer: Customer, index: number) => (
                    <tr key={customer.id} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-2">
                        <div className="text-sm font-medium text-gray-900">{customer.code}</div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm font-medium text-gray-900">{customer.customerName}</div>
                        {customer.email && (
                          <div className="text-xs text-gray-500">{customer.email}</div>
                        )}
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm text-gray-900">{customer.phone}</div>
                      </td>
                      <td className="py-4 px-2">
                        {getAccountBadge(customer.account)}
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(customer.openingBalance || "0")}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        {getStatusBadge(customer.status)}
                      </td>
                      <td className="py-4 px-2">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="p-1 h-8 w-8 text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredCustomers.length === 0 && (
              <div className="text-center py-8">
                <div className="text-gray-500 text-sm">{t('No customers found.')}</div>
              </div>
            )}

            {/* Pagination Info */}
            <div className="flex items-center justify-between py-4">
              <div className="text-sm text-gray-600">
                {t('Showing')} {Math.min(filteredCustomers.length, parseInt(entriesPerPage))} {t('of')} {filteredCustomers.length} {t('entries')}
              </div>
              <div className="text-center text-gray-400 text-xs">
                {t('All rights reserved © 2025 VoM')}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CustomerList;