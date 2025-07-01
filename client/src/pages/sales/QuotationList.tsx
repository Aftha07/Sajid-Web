import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChevronDown, FileText, Eye, Edit, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Quotation {
  id: string;
  referenceId: string;
  customerId: string;
  customerName: string;
  issueDate: Date;
  dueDate: Date;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  discountAmount: number;
  vatPercentage: number;
  amount: number;
}

export default function QuotationList() {
  const [filterExpanded, setFilterExpanded] = useState(true);
  const [customerFilter, setCustomerFilter] = useState("All");
  const [issueDateFrom, setIssueDateFrom] = useState("");
  const [issueDateTo, setIssueDateTo] = useState("");
  const [dueDateFrom, setDueDateFrom] = useState("");
  const [dueDateTo, setDueDateTo] = useState("");
  const [amountFilter, setAmountFilter] = useState("");

  const { data: quotations = [], isLoading } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["/api/customers"],
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
            <span>Sales</span>
            <span>/</span>
            <span className="text-teal-600">Quotation</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Quotations</h1>
        </div>
        <div className="flex items-center space-x-2">
          {/* Action Buttons */}
          <Button variant="outline" size="sm" className="p-2">
            <FileText className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" className="p-2">
            <FileText className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" className="p-2">
            <FileText className="w-4 h-4" />
          </Button>
          <Button 
            className="bg-teal-600 hover:bg-teal-700 text-white"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <Card className="mb-6">
        <Collapsible open={filterExpanded} onOpenChange={setFilterExpanded}>
          <CollapsibleTrigger asChild>
            <div className="flex items-center justify-between p-4 cursor-pointer bg-teal-600 text-white rounded-t-lg">
              <span className="font-medium">Filter</span>
              <ChevronDown className={cn("w-4 h-4 transition-transform", filterExpanded && "rotate-180")} />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="p-6 space-y-4">
              {/* First Row - Customer and Issue Date */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer</label>
                  <Select value={customerFilter} onValueChange={setCustomerFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      {customers.map((customer: any) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.companyName || customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Issue Date</label>
                  <div className="relative">
                    <Input
                      type="date"
                      placeholder="dd-mm-yyyy"
                      value={issueDateFrom}
                      onChange={(e) => setIssueDateFrom(e.target.value)}
                      className="pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">&nbsp;</label>
                  <div className="relative">
                    <Input
                      type="date"
                      placeholder="dd-mm-yyyy"
                      value={issueDateTo}
                      onChange={(e) => setIssueDateTo(e.target.value)}
                      className="pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Second Row - Due Date and Amount */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                  <div className="relative">
                    <Input
                      type="date"
                      placeholder="dd-mm-yyyy"
                      value={dueDateFrom}
                      onChange={(e) => setDueDateFrom(e.target.value)}
                      className="pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">&nbsp;</label>
                  <div className="relative">
                    <Input
                      type="date"
                      placeholder="dd-mm-yyyy"
                      value={dueDateTo}
                      onChange={(e) => setDueDateTo(e.target.value)}
                      className="pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amountFilter}
                    onChange={(e) => setAmountFilter(e.target.value)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2 pt-2">
                <Button className="bg-teal-600 hover:bg-teal-700 text-white px-6">
                  Apply
                </Button>
                <Button variant="outline" className="px-6 bg-orange-500 hover:bg-orange-600 text-white border-orange-500">
                  Clear
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">Show</span>
          <Select defaultValue="10">
            <SelectTrigger className="w-20 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-gray-600">entries</span>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs font-medium">Reference ID</TableHead>
                <TableHead className="text-xs font-medium">Customer</TableHead>
                <TableHead className="text-xs font-medium">Issue Date</TableHead>
                <TableHead className="text-xs font-medium">Due Date</TableHead>
                <TableHead className="text-xs font-medium">Status</TableHead>
                <TableHead className="text-xs font-medium">Discount Amount</TableHead>
                <TableHead className="text-xs font-medium">Vat %</TableHead>
                <TableHead className="text-xs font-medium">Amount</TableHead>
                <TableHead className="text-xs font-medium">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    Loading quotations...
                  </TableCell>
                </TableRow>
              ) : quotations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    No quotations found
                  </TableCell>
                </TableRow>
              ) : (
                quotations.map((quotation: any) => (
                  <TableRow key={quotation.id}>
                    <TableCell className="text-xs">{quotation.referenceId}</TableCell>
                    <TableCell className="text-xs">
                      {customers.find((c: any) => c.id === quotation.customerId)?.companyName || 
                       customers.find((c: any) => c.id === quotation.customerId)?.name || 
                       'Unknown Customer'}
                    </TableCell>
                    <TableCell className="text-xs">{formatDate(quotation.issueDate)}</TableCell>
                    <TableCell className="text-xs">{formatDate(quotation.dueDate)}</TableCell>
                    <TableCell>
                      <Badge className={cn("text-xs", getStatusColor(quotation.status))}>
                        {quotation.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{formatAmount(quotation.discountAmount || 0)}</TableCell>
                    <TableCell className="text-xs">{(quotation.vatPercentage || 0).toFixed(2)}%</TableCell>
                    <TableCell className="text-xs font-medium">{formatAmount(quotation.amount)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-green-600 hover:text-green-800">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-orange-600 hover:text-orange-800">
                          <FileText className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-600 hover:text-red-800">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Footer */}
      <div className="mt-4 text-center text-xs text-gray-500">
        All rights reserved © 2023 VOM.
      </div>
    </div>
  );
}