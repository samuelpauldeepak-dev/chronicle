import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface ApiKeyEmailProps {
  keyName: string;
}

export const ApiKeyEmail = ({ keyName = "Default Key" }: ApiKeyEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Security Alert: New API Key Generated</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>New API Key Generated</Heading>
          <Text style={text}>
            This is an automated security alert to let you know that a new API key 
            named <strong>"{keyName}"</strong> was just generated for your Chronicle account.
          </Text>
          <Text style={text}>
            If you generated this key, you can safely ignore this email.
          </Text>
          <Text style={text}>
            If you did not perform this action, please log in to your account immediately, 
            revoke the unauthorized key, and change your password to secure your account.
          </Text>
          <Text style={footer}>
            — Chronicle Security
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default ApiKeyEmail;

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
  color: "#d93025",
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

const footer = {
  color: "#8898aa",
  fontSize: "14px",
  lineHeight: "24px",
  marginTop: "32px",
  borderTop: "1px solid #eaeaea",
  paddingTop: "24px",
};
