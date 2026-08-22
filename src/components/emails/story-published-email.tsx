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

interface StoryPublishedEmailProps {
  storyTitle: string;
  storyUrl: string;
}

export const StoryPublishedEmail = ({ 
  storyTitle = "How to build a Next.js app", 
  storyUrl = "https://spdic.com/articles/how-to-build-nextjs" 
}: StoryPublishedEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Your story "{storyTitle}" is now live!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Story Published</Heading>
          <Text style={text}>
            Congratulations! Your latest story, <strong>"{storyTitle}"</strong>, is now live 
            and available for the world to read on Chronicle.
          </Text>
          <Section style={btnContainer}>
            <Button style={button} href={storyUrl}>
              View Your Story
            </Button>
          </Section>
          <Text style={text}>
            Share it with your network to start building your audience and engaging with readers.
          </Text>
          <Text style={footer}>
            — The Chronicle Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default StoryPublishedEmail;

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
