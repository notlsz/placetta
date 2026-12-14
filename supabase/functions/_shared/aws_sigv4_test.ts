import { assertEquals, assertMatch } from "jsr:@std/assert@1";
import { amzDateOf, sign } from "./aws_sigv4.ts";

// AWS's published SigV4 test suite, "get-vanilla": GET / on example.amazonaws.com, 2015-08-30 12:36:00 UTC, us-east-1,
// service "service", with AWS's example credentials.
const creds = { accessKeyId: "AKIDEXAMPLE", secretAccessKey: "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY" };

Deno.test("sigv4: AWS's get-vanilla test vector", async () => {
  const h = await sign({ method: "GET", host: "example.amazonaws.com", path: "/", region: "us-east-1", service: "service", amzDate: "20150830T123600Z" }, creds);
  assertEquals(h.Authorization,
    "AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/service/aws4_request, SignedHeaders=host;x-amz-date, Signature=5fa00fa31553b73ebf1942676e86291e8372ff2a2260956d9b8aae1d763fbf31");
  assertEquals(h["x-amz-date"], "20150830T123600Z");
});

Deno.test("sigv4: a session token is signed and sent; the host header is left to fetch", async () => {
  const h = await sign({ method: "POST", host: "metering.marketplace.us-east-1.amazonaws.com", body: "{}", region: "us-east-1", service: "aws-marketplace",
    headers: { "content-type": "application/x-amz-json-1.1", "x-amz-target": "AWSMPMeteringService.ResolveCustomer" }, amzDate: "20261212T200000Z" },
    { ...creds, sessionToken: "TOKEN" });
  assertEquals(h["x-amz-security-token"], "TOKEN");
  assertEquals(h.host, undefined);
  assertMatch(h.Authorization, /SignedHeaders=content-type;host;x-amz-date;x-amz-security-token;x-amz-target, Signature=[0-9a-f]{64}$/);
  assertMatch(h.Authorization, /Credential=AKIDEXAMPLE\/20261212\/us-east-1\/aws-marketplace\/aws4_request/);
});

Deno.test("sigv4: amz dates", () => {
  assertEquals(amzDateOf(new Date("2026-12-12T20:45:21.123Z")), "20261212T204521Z");
});
