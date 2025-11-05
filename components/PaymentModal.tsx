import React, { useState } from 'react';
import Modal from './Modal';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess: (amount: number) => void;
}

type PaymentStep = 'select' | 'pay' | 'verifying' | 'success';

const COIN_PACKAGES = [
    { coins: 100, price: 10 },
    { coins: 550, price: 50 },
    { coins: 1200, price: 100 },
];

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onPurchaseSuccess }) => {
    const [step, setStep] = useState<PaymentStep>('select');
    const [selectedPackage, setSelectedPackage] = useState(COIN_PACKAGES[0]);

    const handleSelectPackage = (pkg: typeof COIN_PACKAGES[0]) => {
        setSelectedPackage(pkg);
        setStep('pay');
    };

    const handlePayment = () => {
        setStep('verifying');
        setTimeout(() => {
            setStep('success');
            onPurchaseSuccess(selectedPackage.coins);
            setTimeout(() => {
                handleClose();
            }, 2000);
        }, 2500);
    };

    const handleClose = () => {
        onClose();
        // Reset state after a short delay to allow for closing animation
        setTimeout(() => {
            setStep('select');
        }, 300);
    }
    
    const renderContent = () => {
        switch(step) {
            case 'pay':
                return (
                    <div>
                        <button onClick={() => setStep('select')} className="text-sm text-indigo-300 mb-4">&larr; Back to packages</button>
                        <h3 className="text-2xl font-bold mb-2 text-amber-400">Complete Your Purchase</h3>
                        <p className="text-indigo-300 mb-4">Pay ₹{selectedPackage.price} to the UPI ID or scan the QR code.</p>
                        <div className="bg-gray-900 p-4 rounded-lg mb-4 border border-indigo-600">
                             <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=puneet.jsr02@oksbi%26pn=Tambola%20King%26am=${selectedPackage.price}`} alt="QR Code" className="mx-auto rounded-lg bg-white p-2" />
                             <p className="font-mono text-lg text-green-400 text-center mt-3">puneet.jsr02@oksbi</p>
                        </div>
                        <button onClick={handlePayment} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105">
                            I Have Paid ₹{selectedPackage.price}
                        </button>
                    </div>
                );
            case 'verifying':
                return (
                     <div className="text-center p-8">
                        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-amber-400 mx-auto mb-4"></div>
                        <h3 className="text-2xl font-bold text-amber-400">Verifying Payment...</h3>
                        <p className="text-indigo-300">Please wait, this may take a moment.</p>
                    </div>
                );
            case 'success':
                 return (
                     <div className="text-center p-8">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-400 mx-auto mb-4" viewBox="0 0 20 20" fill="currentColor">
                             <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                         </svg>
                        <h3 className="text-2xl font-bold text-green-400">Payment Successful!</h3>
                        <p className="text-indigo-300">{selectedPackage.coins} coins have been added to your account.</p>
                    </div>
                );
            case 'select':
            default:
                return (
                     <div>
                        <h3 className="text-2xl font-bold mb-6 text-amber-400">Buy More Coins</h3>
                        <div className="space-y-3">
                            {COIN_PACKAGES.map(pkg => (
                                <button key={pkg.coins} onClick={() => handleSelectPackage(pkg)} className="w-full text-left bg-indigo-600/50 p-4 rounded-lg flex justify-between items-center hover:bg-indigo-500/80 transition-all transform hover:scale-105">
                                    <span className="font-bold text-lg text-yellow-300">{pkg.coins} Coins</span>
                                    <span className="bg-green-600 font-bold text-white py-1 px-3 rounded-md">₹{pkg.price}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )
        }
    }


    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <div className="text-center">
               {renderContent()}
            </div>
        </Modal>
    );
};

export default PaymentModal;