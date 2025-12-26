
import { useState, useCallback, useEffect } from "react";
import {
  Form,
  FormLayout,
  TextField,
  Button,
  Card,
  Select,
  ColorPicker,
  RangeSlider,
  Text,
  BlockStack,
  Box,
  InlineGrid,
  Divider,
} from "@shopify/polaris";
import { useAuthenticatedFetch, useAppBridge } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export function TimerForm({ timer = {} }) {
  const [title, setTitle] = useState(timer.title || "");
  const [startDate, setStartDate] = useState(timer.startDate ? new Date(timer.startDate).toISOString().slice(0, 16) : "");
  const [endDate, setEndDate] = useState(timer.endDate ? new Date(timer.endDate).toISOString().slice(0, 16) : "");
  const [description, setDescription] = useState(timer.settings?.description || "Special Offer Ends In:");
  
  // Settings
  const [textColor, setTextColor] = useState(hexToHsb(timer.settings?.textColor || "#000000"));
  const [backgroundColor, setBackgroundColor] = useState(hexToHsb(timer.settings?.backgroundColor || "#ffffff"));
  const [urgencyThreshold, setUrgencyThreshold] = useState(timer.settings?.urgencyThreshold || 5);
  
  // If we had a product picker, we'd handle productId here. For MVP, leaving as optional/global.
  
  const fetch = useAuthenticatedFetch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    const method = timer._id ? "PUT" : "POST";
    const url = timer._id ? `/api/timers/${timer._id}` : "/api/timers";

    const payload = {
      title,
      startDate,
      endDate,
      settings: {
        description,
        textColor: hsbToHex(textColor),
        backgroundColor: hsbToHex(backgroundColor),
        urgencyThreshold,
      },
      productId: null, // Global for now
    };

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      navigate("/");
    } else {
      console.error("Failed to save timer");
    }
    setIsLoading(false);
  }, [title, startDate, endDate, description, textColor, backgroundColor, urgencyThreshold, timer, fetch, navigate]);

  // Color helpers
  function hexToHsb(hex) {
      // Simplified mock, real implementation needs full conversion or use Polaris util if available
      return { hue: 0, saturation: 0, brightness: 0 }; 
  }
  function hsbToHex(hsb) {
      // Simplified mock - in real app use @shopify/polaris-tokens or similar
      // Since color picker logic is complex, let's stick to TextFields for colors in MVP if easier, 
      // but let's try to be basic. 
      // ACTUALLY: Let's just use TextFields for Hex codes to be safe and fast for this MVP.
      return "#000000"; 
  }

  // Simplified Color Handling for MVP ease
  const [textColorHex, setTextColorHex] = useState(timer.settings?.textColor || "#000000");
  const [bgColorHex, setBgColorHex] = useState(timer.settings?.backgroundColor || "#ffffff");

  const actualSubmit = async () => {
      setIsLoading(true);
      const method = timer._id ? "PUT" : "POST";
      const url = timer._id ? `/api/timers/${timer._id}` : "/api/timers";

      const payload = {
        title,
        startDate,
        endDate,
        settings: {
          description,
          textColor: textColorHex,
          backgroundColor: bgColorHex,
          urgencyThreshold,
        },
        productId: null, 
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        navigate("/");
      }
      setIsLoading(false);
  };

  return (
    <Form onSubmit={actualSubmit}>
      <BlockStack gap="400">
        <Card>
          <BlockStack gap="400">
            <Text variant="headingMd">Timer Details</Text>
            <TextField
                label="Campaign Title"
                value={title}
                onChange={setTitle}
                autoComplete="off"
            />
            <InlineGrid columns="2" gap="400">
                <TextField
                    label="Start Date/Time"
                    type="datetime-local"
                    value={startDate}
                    onChange={setStartDate}
                    autoComplete="off"
                />
                <TextField
                    label="End Date/Time"
                    type="datetime-local"
                    value={endDate}
                    onChange={setEndDate}
                    autoComplete="off"
                />
            </InlineGrid>
            <TextField
                label="Display Message"
                value={description}
                onChange={setDescription}
                autoComplete="off"
                helpText="Text shown above the timer (e.g., 'Sale ends in:')"
            />
          </BlockStack>
        </Card>

        <Card>
           <BlockStack gap="400">
             <Text variant="headingMd">Appearance & Urgency</Text>
             <InlineGrid columns="2" gap="400">
                <TextField
                    label="Text Color (Hex)"
                    value={textColorHex}
                    onChange={setTextColorHex}
                    autoComplete="off"
                    prefix="#"
                />
                <TextField
                    label="Background Color (Hex)"
                    value={bgColorHex}
                    onChange={setBgColorHex}
                    autoComplete="off"
                    prefix="#"
                />
             </InlineGrid>
             <RangeSlider
                label="Urgency Threshold (Minutes)"
                min={1}
                max={60}
                value={urgencyThreshold}
                onChange={setUrgencyThreshold}
                output
                helpText="When remaining time is less than this, urgency styles apply."
             />
           </BlockStack>
        </Card>

        <Box paddingBlockEnd="400">
             <Button submit variant="primary" loading={isLoading}>Save Timer</Button>
        </Box>
      </BlockStack>
    </Form>
  );
}
