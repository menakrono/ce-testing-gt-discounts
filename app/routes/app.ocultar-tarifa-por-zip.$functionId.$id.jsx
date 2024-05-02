import { useState, useEffect } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  Select,
  TextField,
} from "@shopify/polaris";
import {
  Form,
  useActionData,
  useNavigation,
  useSubmit,
  useLoaderData,
} from "@remix-run/react";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
export const loader = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  if (id != "new") {
    const gid = `gid://shopify/DeliveryCustomization/${id}`;
    const response = await admin.graphql(
      `#graphql
        query getDeliveryCustomization($id: ID!) {
          deliveryCustomization(id: $id) {
            id
            title
            enabled
            metafield(namespace: "$app:checkout-extensibility-chile", key: "function-configuration") {
              id
              value
            }
          }
        }`,
       {
        variables: {
          id: gid,
        },
      }
    );
    const responseJson = await response.json();
    const deliveryCustomization = responseJson.data.deliveryCustomization;
    const metafieldValue = JSON.parse(deliveryCustomization.metafield.value);
    return {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        regionCode: metafieldValue.regionCode,
        zip: metafieldValue.zip,
        codeRate: metafieldValue.codeRate
      }),
    };
  }
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      regionCode: "",
      zip: "",
      codeRate: "",
    }),
  };
};
export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const regionCode = formData.get("regionCode");
  const zip = formData.get("zip");
  const codeRate = formData.get("codeRate");
  
  const deliveryCustomizationInput = {
    functionId,
    title: `Ocultar rate por zip`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          regionCode,
          zip,
          codeRate
        }),
      },
    ],
  };
  if (id != "new") {
    const response = await admin.graphql(
      `#graphql
        mutation updateDeliveryCustomization($id: ID!, $input: DeliveryCustomizationInput!) {
          deliveryCustomizationUpdate(id: $id, deliveryCustomization: $input) {
            deliveryCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          id: `gid://shopify/DeliveryCustomization/${id}`,
          input: deliveryCustomizationInput,
        },
      }
    );
    const responseJson = await response.json();
    const errors = responseJson.data.deliveryCustomizationUpdate?.userErrors;
    return json({ errors });
  } else {
    const response = await admin.graphql(
      `#graphql
        mutation createDeliveryCustomization($input: DeliveryCustomizationInput!) {
          deliveryCustomizationCreate(deliveryCustomization: $input) {
            deliveryCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          input: deliveryCustomizationInput,
        },
      }
    );
    const responseJson = await response.json();
    const errors = responseJson.data.deliveryCustomizationCreate?.userErrors;
    return json({ errors });
  }
};
export default function DeliveryCustomization() {
  const submit = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();
  const [regionCode, setRegionCode] = useState(loaderData.regionCode);
  const [zip, setZIP] = useState(loaderData.zip);
  const [codeRate, setCodeRate] = useState(loaderData.codeRate);
  
  useEffect(() => {
    if (loaderData) {
      const parsedData = JSON.parse(loaderData.body);
      setRegionCode(parsedData.regionCode);
      setZIP(parsedData.zip);
      setCodeRate(parsedData.codeRate);
    }
  }, [loaderData]);
  const isLoading = navigation.state === "submitting";
  useEffect(() => {
    if (actionData?.errors.length === 0) {
      open('shopify:admin/settings/shipping/customizations', '_top')
    }
  }, [actionData?.errors]);
  const errorBanner = actionData?.errors.length ? (
    <Layout.Section>
    <Banner
      title="There was an error creating the customization."
      status="critical"
    >
      <ul>
        {actionData?.errors.map((error, index) => {
          return <li key={`${index}`}>{error.message}</li>;
        })}
      </ul>
    </Banner>
  </Layout.Section>
) : null;

const handleSubmit = () => {
  submit({ regionCode, zip, codeRate }, { method: "post" });
};

const options = [
  {label: 'Seleccione una transportadora', value: ''},
  {label: 'Blue Express', value: 'Blue Express'},
  {label: 'Blue Express cod', value: 'Blue Express cod'},
  {label: 'Recíbelo', value: 'Recíbelo'},
  {label: 'Chazki', value: 'Chazki'},
  {label: 'DHL', value: 'DHL'},
  {label: 'Coordinadora mp', value: 'Coordinadora mp'},
  {label: 'Coordinadora cod', value: 'Coordinadora cod'},
  {label: 'Vueltap', value: 'Vueltap'},
  {label: 'Urbanex', value: 'Urbanex'},
  {label: 'Vueltap med', value: 'Vueltap med'},
  {label: 'Nirex', value: 'Nirex'},
  {label: 'Urbano cod', value: 'Urbano cod'},
  {label: 'Urbano mp', value: 'Urbano mp'}
];

return (
  <Page
    title="Ocultar transportadora por codigo de la región y zip"
    backAction={{
      content: "Ocultar tarifa por zip",
      onAction: () => open('shopify:admin/settings/shipping/customizations', '_top')
    }}
    primaryAction={{
      content: "Save",
      loading: isLoading,
      onAction: handleSubmit,
    }}
  >
    <Layout>
      {errorBanner}
      <Layout.Section>
        <Card>
          <Form method="post">
            <FormLayout>
              <FormLayout.Group>
                <TextField
                  name="regionCode"
                  type="text"
                  label="Code Region"
                  value={regionCode}
                  onChange={setRegionCode}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="on"
                />
                <TextField
                  name="zip"
                  type="text"
                  label="zip"
                  value={zip}
                  onChange={setZIP}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
                <Select
                  name="codeRate"
                  label="Code de Tarifa"
                  options={options}
                  value={codeRate}
                  onChange={setCodeRate}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
            </FormLayout>
          </Form>
        </Card>
      </Layout.Section>
    </Layout>
  </Page>
);
}