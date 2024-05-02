import { useState, useEffect, useCallback } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  TextField,
  Select,
  Text 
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
        codeRateVueltap: metafieldValue.codeRateVueltap,
        country: metafieldValue.country,
        selectedTags: metafieldValue.selectedTags,
        city: metafieldValue.city,
        codeState: metafieldValue.codeState
      }),
    };
  }

  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      codeRateVueltap: "",
      country: "",
      selectedTags: "",
      city: "",
      codeState: ""
    }),
  };
};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const codeRateVueltap = formData.get("codeRateVueltap");
  const country = formData.get("country");
  const selectedTags = formData.get("selectedTags").split(",");
  const city = formData.get("city")
  const codeState = formData.get("codeState")


  const deliveryCustomizationInput = {
    functionId,
    title: `Ocultar tarifa Vueltap primera Ciudad`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
            codeRateVueltap,
            country,
            selectedTags,
            city,
            codeState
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
  
  const [codeRateVueltap, setCodeRateVueltap] = useState(loaderData.codeRateVueltap);
  const [country, setCountry] = useState(loaderData.country);
  const [selectedTags, setSelectedTags] = useState(loaderData.selectedTags);
  const [city, setCity] = useState(loaderData.city);
  const [codeState, setCodeState] = useState(loaderData.codeState);
  

  useEffect(() => {
    if (loaderData) {
      const parsedData = JSON.parse(loaderData.body);
      setCodeRateVueltap(parsedData.codeRateVueltap);
      setCountry(parsedData.country);
      setSelectedTags(parsedData.selectedTags == "undefined"?"":parsedData.selectedTags);
      setCity(parsedData.city);
      setCodeState(parsedData.codeState);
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
  submit({ codeRateVueltap, country, selectedTags, city, codeState }, { method: "post" });
};

const options = [
    {label: 'Seleccionar una transportadora', value: ''},
    {label: 'Blue Express', value: 'Blue Express'},
    {label: 'Blue Express cod', value: 'Blue Express cod'},
    {label: 'Recíbelo', value: 'Recíbelo'},
    {label: 'Chazki', value: 'Chazki'},
    {label: 'DHL', value: 'DHL'},
    {label: 'Coordinadora mp', value: 'Coordinadora mp'},
    {label: 'Coordinadora cod', value: 'Coordinadora cod'},
    {label: 'Vueltap', value: 'Vueltap'},
    {label: 'Urbanex', value: 'Urbanex'},
    {label: 'Vueltap med', value: 'Vueltap med'}
];

const countries = [
  {label: 'Selecciona el pais', value: ''},
  {label: 'Chile', value: 'Chile'},
  {label: 'México', value: 'Mexico'},
  {label: 'Colombia', value: 'Colombia'}
];

const cities = [
    {label: 'Selecciona el ciudad', value: ''},
    {label: 'Bógota', value: 'BOGOTA'},
    {label: 'Medellin', value: 'MEDELLIN'}
  ];

const states = [
    {label: 'Selecciona el región', value: ''},
    {label: 'Bógota', value: 'DC'},
    {label: 'Antioquia', value: 'ANT'}
];  


return (
  <Page
    title="Ocultar tarifa Vueltap primera Ciudad"
    backAction={{
      content: "Delivery customizations",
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
                <Select
                  name="country"
                  label="Pais"
                  options={countries}
                  value={country}
                  onChange={setCountry}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField label="Tags" value={selectedTags} onChange={setSelectedTags} autoComplete="on" />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Configuración Cobertura Vueltap primera Ciudad</Text>
              <FormLayout.Group>
                <Select
                  name="codeRateVueltap"
                  label="Code Tarifa a ocultar"
                  options={options}
                  value={codeRateVueltap}
                  onChange={setCodeRateVueltap}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="state"
                  label="Region"
                  options={states}
                  value={codeState}
                  onChange={setCodeState}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="city"
                  label="Ciudad"
                  options={cities}
                  value={city}
                  onChange={setCity}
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
