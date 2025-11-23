import React from 'react';
import { ServiceRecord } from '../types';

interface ServiceSlipProps {
  record: ServiceRecord;
  refProp?: React.Ref<HTMLDivElement>;
}

export const ServiceSlip = React.forwardRef<HTMLDivElement, ServiceSlipProps>(({ record }, ref) => {
  return (
    <div ref={ref} className="p-8 border-2 border-black w-full max-w-[80mm] mx-auto bg-white text-black font-mono text-sm">
      <div className="text-center mb-4 border-b-2 border-black pb-2">
        <h1 className="font-bold text-lg leading-tight">MAB CAPS AND<br/>LAUNDRY SERVICES</h1>
        <p className="text-xs mt-1">OFFICIAL RECEIPT</p>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between">
          <span className="font-bold">Date:</span>
          <span>{record.date}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Customer:</span>
          <span>{record.fullName}</span>
        </div>
        <div className="border-b border-dashed border-black my-2"></div>
        <div>
          <span className="font-bold block">Address:</span>
          <span className="break-words">{record.address}</span>
        </div>
        <div>
          <span className="font-bold block">Phone:</span>
          <span>{record.phoneNumber}</span>
        </div>
      </div>

      <table className="w-full mb-4">
        <thead>
          <tr className="border-b border-black">
            <th className="text-left py-1">Item</th>
            <th className="text-right py-1">Qty</th>
            <th className="text-right py-1">Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-1">
              {record.serviceType === 'Other' ? record.customServiceType : record.serviceType}
            </td>
            <td className="text-right py-1">{record.numberOfUnits}</td>
            <td className="text-right py-1">₦{record.unitCost}</td>
          </tr>
        </tbody>
      </table>

      <div className="border-t-2 border-black pt-2 mb-6">
        <div className="flex justify-between font-bold text-lg">
          <span>TOTAL:</span>
          <span>₦{record.totalAmount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span>Method:</span>
          <span>{record.paymentMethod.toUpperCase()}</span>
        </div>
      </div>

      <div className="text-center text-[10px] mt-8 border-t border-gray-400 pt-2">
        <p>Thank you for your patronage!</p>
        <p className="font-bold mt-2">© 2025 DEVELOPED BY<br/>SKYLINK INNOVATION HUB</p>
      </div>
    </div>
  );
});

ServiceSlip.displayName = 'ServiceSlip';