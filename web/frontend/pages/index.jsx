
import { Card, Page, Layout, TextContainer, Image, Stack, Link, Text, BlockStack } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useTranslation } from "react-i18next";
import { TimerList } from "../components/TimerList";
import { useAuthenticatedFetch } from "../hooks";
import { useState, useEffect } from "react";

export default function HomePage() {
  const { t } = useTranslation();
  const fetch = useAuthenticatedFetch();
  const [timers, setTimers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTimers = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/timers");
        if (response.ok) {
            const data = await response.json();
            setTimers(data);
        }
      } catch (err) {
          console.error(err);
      }
      setIsLoading(false);
  };

  const deleteTimer = async (id) => {
      if(!confirm("Are you sure?")) return;
      
      const response = await fetch(`/api/timers/${id}`, { method: 'DELETE' });
      if(response.ok) {
          loadTimers();
      }
  };

  useEffect(() => {
      loadTimers();
  }, []);

  return (
    <Page fullWidth>
      <TitleBar title="Countdown Timers" primaryAction={{
        content: "Create Timer",
        url: "/timers/manage",
      }} />
      <Layout>
        <Layout.Section>
           <TimerList timers={timers} isLoading={isLoading} onDelete={deleteTimer} />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
