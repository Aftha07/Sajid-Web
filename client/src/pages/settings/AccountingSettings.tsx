import { useLanguage } from "@/contexts/LanguageContext";
import { ChevronLeft } from "lucide-react";

interface AccountingSettingsProps {
  onLogout: () => void;
}

export function AccountingSettings({ onLogout }: AccountingSettingsProps) {
  const { t } = useLanguage();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-gray-100 rounded-md">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <nav className="text-sm text-gray-500">
                Settings / Accounting Settings
              </nav>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <img src="/api/placeholder/120/40" alt="VoM Logo" className="h-8" />
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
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
                    Fiscal Year Start
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option value="january">January</option>
                    <option value="april">April</option>
                    <option value="july">July</option>
                    <option value="october">October</option>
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
  );
}

export default AccountingSettings;