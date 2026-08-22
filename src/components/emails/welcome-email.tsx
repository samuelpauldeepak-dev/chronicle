import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface WelcomeEmailProps {
  name: string;
}

export const WelcomeEmail = ({ name = "Writer" }: WelcomeEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Welcome to Chronicle - Start your writing journey today</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Welcome to Chronicle!</Heading>
          <Text style={text}>
            Hi {name},
          </Text>
          <Text style={text}>
            We're thrilled to have you here. Chronicle is the premier platform for 
            writers and thinkers to share their ideas with the world in a beautiful, 
            distraction-free environment.
          </Text>
          <Section style={btnContainer}>
            <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/write`}>
              Start Writing
            </Button>
          </Section>
          <Text style={text}>
            To get started, we recommend completing your profile and uploading an avatar 
            so readers know who is behind the great stories you'll write.
          </Text>
          <Text style={footer}>
            — The Chronicle Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default WelcomeEmail;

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

const btnContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#1a1a1a",
  borderRadius: "4px",
  color: "#fff",
  fontSize: "15px",
  fontWeight: "500",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const footer = {
  color: "#8898aa",
  fontSize: "14px",
  lineHeight: "24px",
  marginTop: "32px",
  borderTop: "1px solid #eaeaea",
  paddingTop: "24px",
};
