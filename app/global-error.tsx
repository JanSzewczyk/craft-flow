"use client";

import { Button } from "@szum-tech/design-system";
import * as React from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset(): void }) {
  React.useEffect(() => {
    // LogTape is configured only on the server
    // biome-ignore lint/suspicious/noConsole: client error boundaries report to the browser console
    console.error("Global error occurred", error);
  }, [error]);

  return (
    <html lang="pl">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center">
          <div className="text-center">
            <h2 className="mb-4 text-2xl font-bold">Something went wrong!</h2>
            <p className="mb-4 text-gray-600">A critical error has occurred.</p>
            <Button onClick={() => reset()}>Try again</Button>
          </div>
        </div>
      </body>
    </html>
  );
}
