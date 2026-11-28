import { z } from 'zod';
export const demoMessage='Bu bir demo formudur. Talebiniz henüz işletmeye iletilmemektedir.';
export const organizationSchema=z.object({type:z.string().min(1,'Organizasyon türünü seçin.'),date:z.string().min(1,'Bir tarih seçin.'),alternative:z.string().optional(),guests:z.coerce.number().int().positive('Davetli sayısı sıfırdan büyük olmalı.')});
export const contactSchema=z.object({name:z.string().trim().min(3,'Adınızı ve soyadınızı yazın.'),phone:z.string().regex(/^[+\d\s()-]{10,20}$/,'Geçerli bir telefon numarası yazın.'),email:z.string().email('Geçerli bir e-posta adresi yazın.'),consent:z.literal(true,{error:'KVKK onayı gereklidir.'}),note:z.string().optional()});
export const preferencesSchema=z.object({concept:z.string().min(1,'Bir konsept seçin.'),decoration:z.string().min(1,'Dekorasyon tercihinizi seçin.'),music:z.string().min(1,'Müzik tercihinizi seçin.'),extras:z.array(z.string())});
