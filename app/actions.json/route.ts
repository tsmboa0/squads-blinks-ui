import { createActionHeaders, type ActionsJson } from "@solana/actions";

export const GET = async () => {
  const payload: ActionsJson = {
    rules: [
      {
        pathPattern: "/vote",
        apiPath: "/api/actions/vote",
      },
      {
        pathPattern: "/vote/**",
        apiPath: "/api/actions/vote/**",
      },
    ],
  };

  return Response.json(payload, {
    headers: createActionHeaders(),
  });
};

export const OPTIONS = GET;
