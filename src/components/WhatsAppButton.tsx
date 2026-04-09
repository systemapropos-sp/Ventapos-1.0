import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Phone, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface WhatsAppButtonProps {
  customerName: string;
  phoneNumber: string;
  balance?: number;
  orderDetails?: string;
}

export function WhatsAppButton({ customerName, phoneNumber, balance = 0, orderDetails }: WhatsAppButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'balance' | 'custom'>('balance');

  const formatPhoneNumber = (phone: string) => {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    // Add country code if not present (assuming Mexico +52)
    if (cleaned.length === 10) {
      return `52${cleaned}`;
    }
    return cleaned;
  };

  const generateBalanceMessage = () => {
    const date = new Date().toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    return `Hola ${customerName},\n\n` +
           `Te enviamos el resumen de tu cuenta al ${date}:\n\n` +
           `💰 *Balance pendiente:* $${balance.toLocaleString()}\n\n` +
           (orderDetails ? `📋 *Detalles:*\n${orderDetails}\n\n` : '') +
           `Si tienes alguna pregunta, no dudes en contactarnos.\n\n` +
           `¡Gracias por tu preferencia! 🙏`;
  };

  const handleSend = () => {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const textToSend = messageType === 'balance' ? generateBalanceMessage() : message;
    const encodedMessage = encodeURIComponent(textToSend);
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setIsOpen(false);
  };

  const handleOpen = () => {
    setMessage(generateBalanceMessage());
    setMessageType('balance');
    setIsOpen(true);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleOpen}
        className="gap-2 text-green-600 border-green-200 hover:bg-green-50 hover:border-green-300"
      >
        <MessageCircle className="w-4 h-4" />
        WhatsApp
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Enviar por WhatsApp</h3>
                <p className="text-sm text-gray-500 font-normal">{customerName}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="py-4 space-y-4">
            {/* Message Type Selection */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setMessageType('balance');
                  setMessage(generateBalanceMessage());
                }}
                className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
                  messageType === 'balance'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span className="text-sm font-medium">Balance</span>
              </button>
              <button
                onClick={() => {
                  setMessageType('custom');
                  setMessage('');
                }}
                className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
                  messageType === 'custom'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Personalizado</span>
              </button>
            </div>

            {/* Message Preview */}
            <div className="space-y-2">
              <Label>Mensaje</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                className="font-mono text-sm resize-none"
                placeholder="Escribe tu mensaje..."
              />
            </div>

            {/* Phone Preview */}
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">{phoneNumber}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSend}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              <Send className="w-4 h-4 mr-2" />
              Enviar WhatsApp
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
