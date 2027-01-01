"use client";

import * as React from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset(): void }) {
  React.useEffect(() => {
    // LogTape is configured only on the server
    // biome-ignore lint/suspicious/noConsole: client error boundaries report to the browser console
    console.error("Application error occurred", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <div className="text-center">
        <h2 className="mb-4 text-2xl font-bold">Something went wrong!</h2>
        <p className="mb-4 text-gray-600">An unexpected error has occurred.</p>
        <button
          className="rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          onClick={() => reset()}
          type="button"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
