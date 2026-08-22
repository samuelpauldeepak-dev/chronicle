import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface OtpEmailProps {
  validationCode: string;
}

export const OtpEmail = ({ validationCode = "123456" }: OtpEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Your Chronicle Verification Code</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Verify your email address</Heading>
          <Text style={text}>
            Thank you for starting your journey with Chronicle. Please enter the following
            6-digit code to verify your account and complete your registration.
          </Text>
          <Section style={codeContainer}>
            <Text style={code}>{validationCode}</Text>
          </Section>
          <Text style={text}>
            If you did not request this email, you can safely ignore it.
          </Text>
          <Text style={footer}>
            — The Chronicle Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default OtpEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "40px 20px",
  maxWidth: "560px",
  border: "1px solid #eaeaea",
  borderRadius: "8px",
  marginTop: "40px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
};

const h1 = {
  color: "#1a1a1a",
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "40px",
  margin: "0 0 20px",
  fontFamily: 'serif',
};

const text = {
  color: "#444",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 24px",
};

const codeContainer = {
  background: "#f4f4f5",
  borderRadius: "6px",
  margin: "16px 0 24px",
  padding: "24px 0",
  textAlign: "center" as const,
};

const code = {
  color: "#000",
  fontSize: "36px",
  fontWeight: "700",
  letterSpacing: "8px",
  lineHeight: "40px",
  margin: "0",
};

const footer = {
  color: "#8898aa",
  fontSize: "14px",
  lineHeight: "24px",
  marginTop: "32px",
  borderTop: "1px solid #eaeaea",
  paddingTop: "24px",
};
