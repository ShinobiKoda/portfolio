import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiArrowRight } from "react-icons/fi";
import { contactSchema, type ContactFormData } from "../schema/contactSchema";
import sendContact from "../services/contact";
import { cn } from "@/lib/utils";

const field =
  "peer w-full rounded-lg border border-line bg-ink-2 px-4 pb-2.5 pt-6 text-[15px] text-fg placeholder-transparent outline-none transition-[border-color,background-color] duration-200 focus:border-accent/60 focus:bg-ink-3 aria-[invalid=true]:border-holly/60";
const floatLabel =
  "pointer-events-none absolute left-4 top-2 font-mono text-[11px] lowercase text-faint transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-sans peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-mono peer-focus:text-accent";

const ContactForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    mode: "onBlur",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<null | { ok: boolean; message: string }>(null);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 5000);
    return () => clearTimeout(timer);
  }, [status]);

  const onSubmit = async (data: ContactFormData) => {
    setStatus(null);
    setLoading(true);
    const res = await sendContact(data);
    setLoading(false);
    if (res.ok) {
      setStatus({ ok: true, message: res.message ?? "Message sent — I'll reply soon." });
      reset();
    } else {
      setStatus({
        ok: false,
        message: (res.message as string) ?? "Failed to send. Please try again.",
      });
    }
  };

  const Field = ({
    id,
    label,
    type = "text",
    area,
  }: {
    id: keyof ContactFormData;
    label: string;
    type?: string;
    area?: boolean;
  }) => (
    <div className="space-y-1.5">
      <div className="relative">
        {area ? (
          <textarea
            id={id}
            rows={5}
            placeholder={label}
            aria-invalid={!!errors[id]}
            className={cn(field, "resize-none")}
            {...register(id)}
          />
        ) : (
          <input
            id={id}
            type={type}
            placeholder={label}
            aria-invalid={!!errors[id]}
            className={field}
            {...register(id)}
          />
        )}
        <label htmlFor={id} className={floatLabel}>
          {label}
        </label>
      </div>
      {errors[id]?.message && (
        <p className="pl-1 text-xs text-holly">{errors[id]?.message}</p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {Field({ id: "name", label: "Name" })}
        {Field({ id: "email", label: "Email", type: "email" })}
      </div>
      {Field({ id: "title", label: "Subject" })}
      {Field({ id: "message", label: "Message", area: true })}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-ink transition-[background-color,transform] duration-200 hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <span className="size-3.5 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Sending
            </>
          ) : (
            <>
              Send message <FiArrowRight size={15} />
            </>
          )}
        </button>
        {status && (
          <p
            className={cn("text-sm", status.ok ? "text-frost" : "text-holly")}
            aria-live="polite"
          >
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
