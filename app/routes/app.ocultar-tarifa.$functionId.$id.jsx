import { useState, useEffect } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  Select,
  TextField 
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
        codeRate: metafieldValue.codeRate,
        codeRate1: metafieldValue.codeRate1,
        codeRate2: metafieldValue.codeRate2,
        country: metafieldValue.country,
        cantRates: metafieldValue.cantRates
      }),
    };
  }
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      codeRate: "",
      codeRate1: "",
      codeRate2: "",
      country: "",
      cantRates: 0
    }),
  };
};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const codeRate = formData.get("codeRate");
  const codeRate1 = formData.get("codeRate1");
  const codeRate2 = formData.get("codeRate2");
  const country = formData.get("country");
  const cantRates = formData.get("cantRates");
  
  const deliveryCustomizationInput = {
    functionId,
    title: `Ocultar tarifa`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          codeRate,
          codeRate1,
          codeRate2,
          country,
          cantRates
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
  const [codeRate, setCodeRate] = useState(loaderData.codeRate);
  const [codeRate1, setCodeRate1] = useState(loaderData.codeRate1);
  const [codeRate2, setCodeRate2] = useState(loaderData.codeRate2);
  const [country, setCountry] = useState(loaderData.country);
  const [cantRates, setCantRates] = useState(loaderData.cantRates);
  
  useEffect(() => {
    if (loaderData) {
      const parsedData = JSON.parse(loaderData.body);
      setCodeRate(parsedData.codeRate);
      setCodeRate1(parsedData.codeRate1);
      setCodeRate2(parsedData.codeRate2);
      setCountry(parsedData.country);
      setCantRates(parsedData.cantRates);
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
  submit({ codeRate, codeRate1, codeRate2, country, cantRates }, { method: "post" });
};

const options = [
  {label: 'Selecciona una transportadora', value: ''},
  {label: 'Blue Express', value: 'Blue Express'},
  {label: 'Blue Express cod', value: 'Blue Express cod'},
  {label: 'Recíbelo', value: 'Recibelo'},
  {label: 'Blue Express (Envio Gratis)', value:'Blue Express (Envio Gratis)'},
  {label: 'Recoge en tienda', value:'Recoge en tienda'},
  {label: 'Recíbelo (Envio Gratis)', value:'Recíbelo (Envio Gratis)'},
  {label: 'Coordinadora mp', value: 'Coordinadora mp'},
  {label: 'Coordinadora cod', value: 'Coordinadora cod'},
  {label: 'Vueltap', value: 'Vueltap'},
  {label: 'Urbanex', value: 'Urbanex'},
  {label: 'Vueltap med', value: 'Vueltap med'},
  {label: 'Nirex', value: 'Nirex'},
  {label: 'Urbano cod', value: 'Urbano cod'},
  {label: 'Urbano mp', value: 'Urbano mp'}
];

const countries = [
  {label: 'Selecciona el pais', value: ''},
  {label: 'Chile', value: 'Chile'},
  {label: 'México', value: 'Mexico'},
  {label: 'Colombia', value: 'Colombia'},
  {label: 'Perú', value: 'Peru'}
];

const handleChangeCantRates = (data) => {
  let valueCantRates = 0;
  if(parseInt(data) > 3){
    valueCantRates = 3;
  }else{
    valueCantRates = data;
  }

  setCantRates(valueCantRates);
  
}

return (
  <Page
    title="Ocultar transportadora en checkout"
    backAction={{
      content: "Ocultar tarifa",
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
                <TextField
                  name="cantRates"
                  type="number"
                  label="Cantidad de transportadoras a evaluar"
                  value={cantRates}
                  onChange={handleChangeCantRates}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                  min={1}
                  max={4}
                  maxLength={1}
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate"
                  label="Code de Tarifa 1"
                  options={options}
                  value={codeRate}
                  onChange={setCodeRate}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate1"
                  label="Code de Tarifa 2"
                  options={options}
                  value={codeRate1}
                  onChange={setCodeRate1}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate2"
                  label="Code de Tarifa 3"
                  options={options}
                  value={codeRate2}
                  onChange={setCodeRate2}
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