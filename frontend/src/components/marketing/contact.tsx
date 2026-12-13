'use client';
import { usePathname } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Field, Area, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { publicApi } from '@/lib/api';
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(10).max(2500),
});
export function Contact() {
  const { register, handleSubmit, reset } = useForm<z.infer<typeof schema>>(),
    a = useAction();
  return (
    <form
      method="post"
      className="stack panel"
      onSubmit={handleSubmit((values) =>
        a.run(async () => {
          const parsed = schema.safeParse(values);
          if (!parsed.success)
            throw Error('Check your email and include at least 10 characters in your message.');
          await publicApi('/contact', parsed.data);
          reset();
        }, 'Message received. Thank you for getting in touch.'),
      )}
    >
      <Field label="Name" autoComplete="name" required maxLength={100} {...register('name')} />
      <Field
        label="Email"
        autoComplete="email"
        type="email"
        required
        maxLength={254}
        {...register('email')}
      />
      <Field label="Subject" required maxLength={150} {...register('subject')} />
      <Area label="Message" required minLength={10} maxLength={2500} {...register('message')} />
      {a.feedback}
      <Button type="submit" disabled={a.pending}>
        {a.pending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  );
}

export function FooterContact() {
  const path = usePathname();
  return path === '/contact' ? (
    <a href="#content" className="cta acid">
      Back to contact form
    </a>
  ) : (
    <details open>
      <summary>Contact InvoiceSide</summary>
      <Contact />
    </details>
  );
}
