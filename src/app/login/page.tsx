"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [name, setName] = useState("");
  const router = useRouter();

  function submit(event: FormEvent) {
    event.preventDefault();
    localStorage.setItem("intl-law-user", name || "Student");
    router.push("/");
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-6 py-8">
      <h1 className="text-3xl font-bold text-pink-800">Sign In</h1>
      <form onSubmit={submit} className="card p-4">
        <label className="text-sm font-medium text-pink-800">Display name</label>
        <input
          className="mt-2 w-full rounded-md border border-pink-300 px-3 py-2 text-sm"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Law Student"
          required
        />
        <button className="mt-4 rounded-md bg-pink-600 px-4 py-2 font-semibold text-white" type="submit">
          Continue
        </button>
      </form>
    </main>
  );
}
