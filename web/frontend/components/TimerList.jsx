
import { IndexTable, Card, Text, Badge, Button, EmptyState } from "@shopify/polaris";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { DeleteIcon, EditIcon } from "@shopify/polaris-icons";
import { useAuthenticatedFetch } from "../hooks";

export function TimerList({ timers, isLoading, onClone, onDelete }) {
  const navigate = useNavigate();
  const fetch = useAuthenticatedFetch();
  
  const resourceName = {
    singular: 'timer',
    plural: 'timers',
  };

  const rowMarkup = timers.map(
    ({ _id, title, startDate, endDate, isActive, productId }, index) => (
      <IndexTable.Row id={_id} key={_id} position={index}>
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="bold" as="span">
            {title}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{new Date(startDate).toLocaleDateString()}</IndexTable.Cell>
        <IndexTable.Cell>{new Date(endDate).toLocaleDateString()}</IndexTable.Cell>
        <IndexTable.Cell>
            {isActive ? <Badge tone="success">Active</Badge> : <Badge tone="critical">Inactive</Badge>}
        </IndexTable.Cell>
        <IndexTable.Cell>{productId ? "Product Specific" : "Global"}</IndexTable.Cell>
        <IndexTable.Cell>
             <div style={{display: 'flex', gap: '8px'}}>
                 <Button icon={EditIcon} onClick={() => navigate(`/timers/manage?id=${_id}`)} size="micro">Edit</Button>
                 <Button icon={DeleteIcon} tone="critical" onClick={() => onDelete(_id)} size="micro">Delete</Button>
             </div>
        </IndexTable.Cell>
      </IndexTable.Row>
    ),
  );

  if (timers.length === 0 && !isLoading) {
      return (
          <EmptyState
            heading="Create your first countdown timer"
            action={{content: 'Create Timer', onAction: () => navigate("/timers/manage")}}
            image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
          >
            <p>Track promotions and increase urgency on your store.</p>
          </EmptyState>
      )
  }

  return (
    <Card padding="0">
      <IndexTable
        resourceName={resourceName}
        itemCount={timers.length}
        headings={[
          { title: 'Title' },
          { title: 'Start Date' },
          { title: 'End Date' },
          { title: 'Status' },
          { title: 'Type' },
          { title: 'Actions' },
        ]}
        selectable={false}
        loading={isLoading}
      >
        {rowMarkup}
      </IndexTable>
    </Card>
  );
}
