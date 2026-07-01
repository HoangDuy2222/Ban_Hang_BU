import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function ContactInfo() {
  return (
    <div className="flex flex-col h-full gap-6">
      <div className="bg-surface-container p-6 md:p-8 rounded-2xl shadow-sm h-100 border border-outline-variant/20">
        <h2 className="text-xl font-bold text-primary mb-6">{APP_TEXT.CONTACT.INFO_TITLE}</h2>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="text-primary" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-on-surface mb-1">{APP_TEXT.CONTACT.INFO_ADDRESS_TITLE}</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                {APP_TEXT.CONTACT.INFO_ADDRESS_DESC}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Phone className="text-primary" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-on-surface mb-1">{APP_TEXT.CONTACT.INFO_PHONE_TITLE}</h3>
              <p className="text-on-surface-variant text-sm">
                {APP_TEXT.CONTACT.INFO_PHONE_1} <br />
                {APP_TEXT.CONTACT.INFO_PHONE_2}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Mail className="text-primary" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-on-surface mb-1">{APP_TEXT.CONTACT.INFO_EMAIL_TITLE}</h3>
              <p className="text-on-surface-variant text-sm">
                <a href={`mailto:${APP_TEXT.CONTACT.INFO_EMAIL_1}`} className="hover:text-primary">{APP_TEXT.CONTACT.INFO_EMAIL_1}</a> <br />
                <a href={`mailto:${APP_TEXT.CONTACT.INFO_EMAIL_2}`} className="hover:text-primary">{APP_TEXT.CONTACT.INFO_EMAIL_2}</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface-container rounded-2xl overflow-hidden h-[400px] relative border border-outline-variant/20 shadow-sm w-full">
        <iframe
          src={APP_TEXT.CONTACT.MAP_SRC}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          allow="unload"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={APP_TEXT.CONTACT.MAP_ALT}
        ></iframe>
      </div>
    </div>
  );
}
