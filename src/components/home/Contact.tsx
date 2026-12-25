"use client";

import React, { useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "../ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import emailjs from "@emailjs/browser";
import { Toaster, toast } from "sonner";

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Please, enter valid message"),
});

type FormData = z.infer<typeof formSchema>;

const Contact = () => {
  const form = useRef<HTMLFormElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = () => {
    return emailjs
      .sendForm(
        process.env.EMAIL_SERVICE_ID as string,
        process.env.CONTACT_EMAIL_TEMP_ID as string,
        form.current as any,
        {
          publicKey: process.env.PUBLIC_KEY,
        }
      )
      .then(
        () => {
          toast.success("Message sent. Thank you, I will reply by email.");
          reset();
        },
        (error: any) => {
          // Keep what the visitor typed so nothing is lost.
          console.error("Contact form failed:", error);
          toast.error(
            "Your message was not sent. Try again, or email mdpervejhossain0@gmail.com."
          );
        }
      );
  };

  return (
    <>
      <Toaster />
      <form
        ref={form}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("fullName")} />
          {errors.fullName && (
            <p className="text-red-300 text-sm pt-1">
              {errors.fullName.message}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email")} />
          {errors.email && (
            <p className="text-red-300 text-sm pt-1">
              {errors.email.message}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            rows={6}
            className="resize-none"
            {...register("message")}
          />
          {errors.message && (
            <p className="text-red-300 text-sm pt-1">
              {errors.message.message}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full border-0 bg-[#ffd693] px-6 font-semibold text-[#14100a] hover:bg-white"
        >
          {isSubmitting ? "Sending..." : "Send message"}
        </Button>
      </form>
    </>
  );
};

export default Contact;
