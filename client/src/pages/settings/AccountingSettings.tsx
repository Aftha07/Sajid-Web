import { useLanguage } from "@/contexts/LanguageContext";
import { Sidebar } from "@/components/Sidebar";

interface AccountingSettingsProps {
  onLogout: () => void;
}

export function AccountingSettings({ onLogout }: AccountingSettingsProps) {
  const { t } = useLanguage();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar onLogout={onLogout} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-6 py-8">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h1 className="text-2xl font-semibold text-gray-900">{t('Accounting Settings')}</h1>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-4">Configure accounting and financial settings</p>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Accounting Method
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500">
                      <option value="accrual">Accrual Basis</option>
                      <option value="cash">Cash Basis</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Account Code Format
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500">
                      <option value="4digits">4 Digits (1000)</option>
                      <option value="5digits">5 Digits (10000)</option>
                      <option value="6digits">6 Digits (100000)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Inventory Valuation Method
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500">
                      <option value="fifo">FIFO (First In, First Out)</option>
                      <option value="lifo">LIFO (Last In, First Out)</option>
                      <option value="average">Weighted Average</option>
                    </select>
                  </div>
                  <div className="pt-4">
                    <button className="bg-teal-500 text-white px-6 py-2 rounded-md hover:bg-teal-600 transition-colors">
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AccountingSettings;