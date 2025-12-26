
import { Page, Layout, SkeletonPage, Card, Box } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { TimerForm } from "../../components/TimerForm";
import { useAuthenticatedFetch } from "../../hooks";

export default function ManageTimer() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  // Treat "new" or missing ID as create mode
  const isEdit = id && id !== "new";
  const fetch = useAuthenticatedFetch();
  
  const [timer, setTimer] = useState(null);
  const [isLoading, setIsLoading] = useState(isEdit);

  useEffect(() => {
      if (isEdit) {
          const loadTimer = async () => {
              const response = await fetch(`/api/timers/${id}`);
              if (response.ok) {
                  const data = await response.json();
                  setTimer(data);
              }
              setIsLoading(false);
          }
          loadTimer();
      }
  }, [id, isEdit, fetch]);

  // Loading state
  if (isLoading) {
      return (
          <SkeletonPage primaryAction>
              <Layout>
                  <Layout.Section>
                      <Card sectioned><Box minHeight="300px"></Box></Card>
                  </Layout.Section>
              </Layout>
          </SkeletonPage>
      )
  }

  const breadcrumbs = [{ content: "Timers", url: "/" }];

  return (
    <Page>
      <TitleBar
        title={isEdit ? "Edit Timer" : "Create New Timer"}
        breadcrumbs={breadcrumbs}
      />
      <Layout>
        <Layout.Section>
          <TimerForm timer={timer || {}} />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
