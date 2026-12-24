'use client'

import { useState } from 'react'
import { useFakeProgress } from '@/components/motion/useFakeProgress'
import { MapPin, Phone, Mail, Clock, MessageCircle, Check, ArrowRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const contactDetails: { Icon: LucideIcon; label: string; value: string; href?: string }[] = [
  { Icon: MapPin,         label: 'D-Line Branch',  value: '2b Egelege Street off Olu-Obasanjo Road, D-Line Port Harcourt' },
  { Icon: MapPin,         label: 'Eliozu Branch',  value: '1st Plaza after Farm Road 2 Junction, Eliozu, Port Harcourt' },
  { Icon: MapPin,         label: 'Ozuoba Branch',  value: 'No.4 Ogbogoro Ozuoba Road off NTA Road, Port Harcourt' },
  { Icon: Phone,          label: 'Phone',          value: '0807 213 3343', href: 'tel:+2348072133343' },
  { Icon: Mail,           label: 'Email',          value: 'info.czysty@gmail.com', href: 'mailto:info.czysty@gmail.com' },
  { Icon: Clock,          label: 'Hours',          value: 'Monday to Saturday, 8am to 6pm' },
  { Icon: MessageCircle,  label: 'WhatsApp',       value: '0807 213 3343', href: 'https://wa.me/2348072133343' },
]

const inputBase =
  'w-full bg-transparent border-0 border-b border-czysty-green/50 text-czysty-black placeholder:text-czysty-muted/60 font-body text-base px-0 py-3 focus:outline-none focus:border-czysty-green transition-colors duration-200'

export default function Contact() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', message: '',
  })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const sendFill = useFakeProgress(status === 'sending', 2500)

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setStatus('sent')
      setForm({ name: '', phone: '', email: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="relative bg-white overflow-hidden py-16 lg:py-28">

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">

        {/* Header */}
        <div className="reveal mb-10 lg:mb-16">
          <h2 className="display-heading" style={{ fontSize: 'clamp(1.8rem, 5vw, 4rem)', color: '#022811' }}>
            Visit us or send a message
          </h2>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-24 items-start">

          {/* Left — info */}
          <div className="reveal-left">
            <ul className="space-y-5 sm:space-y-6 mb-8 sm:mb-10">
              {contactDetails.map((d) => (
                <li key={d.label} className="flex items-start gap-4">
                  <d.Icon size={15} className="mt-0.5 text-czysty-green opacity-70 shrink-0" />
                  <div>
                    <p className="font-body text-czysty-muted text-[14px] mb-0.5">{d.label}</p>
                    {d.href ? (
                      <a href={d.href} className="font-body text-czysty-green text-[16px] font-medium underline-offset-4 hover:underline">{d.value}</a>
                    ) : (
                      <p className="font-body text-czysty-black text-[16px]">{d.value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right — form */}
          <div className="reveal-right">
            <form onSubmit={onSubmit} className="space-y-5 sm:space-y-6">
              <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label className="font-body text-[14px] text-czysty-muted block mb-1">Full Name *</label>
                  <input name="name" autoComplete="name" value={form.name} onChange={onChange} required placeholder="Jane Doe" className={inputBase} />
                </div>
                <div>
                  <label className="font-body text-[14px] text-czysty-muted block mb-1">Phone Number *</label>
                  <input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={onChange} required placeholder="+234 000 000 0000" className={inputBase} />
                </div>
              </div>

              <div>
                <label className="font-body text-[14px] text-czysty-muted block mb-1">Email Address</label>
                <input name="email" value={form.email} onChange={onChange} type="email" placeholder="you@example.com" className={inputBase} />
              </div>

              <div>
                <label className="font-body text-[14px] text-czysty-muted block mb-1">How Can We Help? *</label>
                <textarea name="message" value={form.message} onChange={onChange} required rows={4}
                  placeholder="Laundry, dry cleaning, a home or office clean, or a question"
                  className={`${inputBase} resize-none`} />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={status === 'sending'} data-busy={status === 'sending' || undefined}
                  className="morph-bar czysty-btn czysty-btn-primary rounded-full w-full py-4 text-sm flex items-center justify-center gap-2">
                  <span ref={sendFill} className="morph-bar__fill" aria-hidden="true" />
                  <span className="morph-bar__label flex items-center gap-2"><span>Send Message</span><ArrowRight size={14} /></span>
                </button>
                <p aria-live="polite" className="font-body text-czysty-muted text-[12px] text-center mt-3 empty:hidden">
                  {status === 'sending' ? 'Sending your message…' : ''}
                </p>
              </div>

              {status === 'sent' && (
                <p className="font-body text-czysty-green text-[13px] text-center py-1 flex items-center justify-center gap-1.5">
                  <Check size={13} /> Message sent. We&apos;ll get back to you soon.
                </p>
              )}
              {status === 'error' && (
                <p className="font-body text-red-600 text-[13px] text-center py-1">
                  Your message didn&apos;t send. Please call or WhatsApp us instead.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
