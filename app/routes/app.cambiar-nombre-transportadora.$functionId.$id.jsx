import { useState, useEffect } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  TextField,
  Checkbox,
  Text,
  Box,
  Divider, 
  Select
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
        nameTransport1: metafieldValue.nameTransport1,
        nameTransport2: metafieldValue.nameTransport2,
        nameTransport3: metafieldValue.nameTransport3,
        nameTransport4: metafieldValue.nameTransport4,
        nameTransport5: metafieldValue.nameTransport5,
        nameChangeTransport1: metafieldValue.nameChangeTransport1,
        nameChangeTransport2: metafieldValue.nameChangeTransport2,
        nameChangeTransport3: metafieldValue.nameChangeTransport3,
        nameChangeTransport4: metafieldValue.nameChangeTransport4,
        nameChangeTransport5: metafieldValue.nameChangeTransport5,
        country: metafieldValue.country,
        cantRates: metafieldValue.cantRates,
        state: metafieldValue.state,
        nameChangeTransport1State: metafieldValue.nameChangeTransport1State,
        nameChangeTransport2State: metafieldValue.nameChangeTransport2State
      }),
    };
  }

  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nameTransport1: "",
      nameTransport2: "",
      nameTransport3: "",
      nameTransport4: "",
      nameTransport5: "",
      nameChangeTransport1: "",
      nameChangeTransport2: "",
      nameChangeTransport3: "",
      nameChangeTransport4: "",
      nameChangeTransport5: "",
      country: "",
      cantRates: "",
      state: "",
      nameChangeTransport1State: "",
      nameChangeTransport2State: ""
    }),
  };
};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const nameTransport1 = formData.get("nameTransport1");
  const nameTransport2 = formData.get("nameTransport2");
  const nameTransport3 = formData.get("nameTransport3");
  const nameTransport4 = formData.get("nameTransport4");
  const nameTransport5 = formData.get("nameTransport5");
  const nameChangeTransport1 = formData.get("nameChangeTransport1");
  const nameChangeTransport2 = formData.get("nameChangeTransport2");
  const nameChangeTransport3 = formData.get("nameChangeTransport3");
  const nameChangeTransport4 = formData.get("nameChangeTransport4");
  const nameChangeTransport5 = formData.get("nameChangeTransport5");
  const country = formData.get("country");
  const cantRates = formData.get("cantRates");
  const state = formData.get("state");
  const nameChangeTransport1State = formData.get("nameChangeTransport1State");
  const nameChangeTransport2State = formData.get("nameChangeTransport2State");
  

  const deliveryCustomizationInput = {
    functionId,
    title: `Cambiar el nombre de los rates creados`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          nameTransport1,
          nameTransport2,
          nameTransport3,
          nameTransport4,
          nameTransport5,
          nameChangeTransport1,
          nameChangeTransport2,
          nameChangeTransport3,
          nameChangeTransport4,
          nameChangeTransport5,
          country,
          cantRates,
          state,
          nameChangeTransport1State,
          nameChangeTransport2State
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
  

  const [nameTransport1, setNameTransport1] = useState(loaderData.nameTransport1);
  const [nameTransport2, setNameTransport2] = useState(loaderData.nameTransport2);
  const [nameTransport3, setNameTransport3] = useState(loaderData.nameTransport3);
  const [nameTransport4, setNameTransport4] = useState(loaderData.nameTransport4);
  const [nameTransport5, setNameTransport5] = useState(loaderData.nameTransport5);
  const [nameChangeTransport1, setNameChangeTransport1] = useState(loaderData.nameChangeTransport1);
  const [nameChangeTransport2, setNameChangeTransport2] = useState(loaderData.nameChangeTransport2);
  const [nameChangeTransport3, setNameChangeTransport3] = useState(loaderData.nameChangeTransport3);
  const [nameChangeTransport4, setNameChangeTransport4] = useState(loaderData.nameChangeTransport4);
  const [nameChangeTransport5, setNameChangeTransport5] = useState(loaderData.nameChangeTransport5);
  const [country, setCountry] = useState(loaderData.country);
  const [cantRates, setCantRates] = useState(loaderData.cantRates);
  const [state, setState] = useState(loaderData.state);
  const [nameChangeTransport1State, setNameChangeTransport1State] = useState(loaderData.nameChangeTransport1State);
  const [nameChangeTransport2State, setNameChangeTransport2State] = useState(loaderData.nameChangeTransport2State);
  

  useEffect(() => {
    if (loaderData) {
      const parsedData = JSON.parse(loaderData.body);
      setCountry(parsedData.country);
      setCantRates(parsedData.cantRates);
      setNameTransport1(parsedData.nameTransport1);
      setNameTransport2(parsedData.nameTransport2);
      setNameTransport3(parsedData.nameTransport3);
      setNameTransport4(parsedData.nameTransport4);
      setNameTransport5(parsedData.nameTransport5);
      setNameChangeTransport1(parsedData.nameChangeTransport1);
      setNameChangeTransport2(parsedData.nameChangeTransport2);
      setNameChangeTransport3(parsedData.nameChangeTransport3);
      setNameChangeTransport4(parsedData.nameChangeTransport4);
      setNameChangeTransport5(parsedData.nameChangeTransport5);
      setState(parsedData.state);
      setNameChangeTransport1State(parsedData.nameChangeTransport1State);
      setNameChangeTransport2State(parsedData.nameChangeTransport2State);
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
  submit({ nameTransport1, nameTransport2, nameTransport3, nameTransport4, nameTransport5, nameChangeTransport1, nameChangeTransport2, nameChangeTransport3, nameChangeTransport4, nameChangeTransport5, country, cantRates, state, nameChangeTransport1State, nameChangeTransport2State }, { method: "post" });
};

const options = [
  {label: 'Selecciona una transportadora', value: ''},
  {label: 'Blue Express', value: 'Blue Express'},
  {label: 'Blue Express cod', value: 'Blue Express cod'},
  {label: 'Recíbelo', value: 'Recíbelo'},
  {label: 'Chazki', value: 'Chazki'},
  {label: 'DHL', value: 'DHL'},
  {label: 'Recoge en tienda', value: 'Recoge en tienda'},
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

const states = [
  {label: 'Selecciona la region', value: ''},
  {label: 'LIMA', value: 'PE-LIM'}
];

const handleChangeCantRates = (data) => {

  let valueCantRates = 0;
  if(parseInt(data) > 5){
    valueCantRates = 5;
  }else{
    valueCantRates = data;
  }

  setCantRates(valueCantRates);
  
  
}

return (
  <Page
    title="Cambiar el nombre de los rates creados"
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
          <Box background="bg" minHeight="50px">
            <Text as="h1" variant="headingLg" alignment="center">
              Configuración de nombre tarifas {country}
            </Text>
          </Box>
          <Divider borderColor="border"/>
          <Box background="bg" minHeight="30px">

          </Box>
          <Form method="post">
            <Box background="bg" minHeight="50px">
              <Text as="h4" variant="headingMd" alignment="start">
                Configuración de nombre de transportadoras
              </Text>
            </Box>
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
              <Text>El campo de región aplica solo para cambio de nombre por Region</Text>
              <FormLayout.Group>
                <Select
                  name="state"
                  label="Región"
                  options={states}
                  value={state}
                  onChange={setState}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>  
              <Text variant="headingMd" as="h6">Code Tarifa 1</Text>
              <FormLayout.Group>
                <Select
                  name="nameTransport1"
                  label="Code Tarifa 1"
                  options={options}
                  value={nameTransport1}
                  onChange={setNameTransport1}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField
                  name="nameChangeTransport1"
                  type="text"
                  label="Nuevo nombre Tarifa 1"
                  value={nameChangeTransport1}
                  onChange={setNameChangeTransport1}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
                <TextField
                  name="nameChangeTransport1State"
                  type="text"
                  label="Nuevo nombre Tarifa 1 por región"
                  value={nameChangeTransport1State}
                  onChange={setNameChangeTransport1State}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Code Tarifa 2</Text>
              <FormLayout.Group>
                <Select
                  name="nameTransport2"
                  options={options}
                  label="Code Tarifa 2"
                  value={nameTransport2}
                  onChange={setNameTransport2}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField
                  name="nameChangeTransport2"
                  type="text"
                  label="Nuevo nombre Tarifa 2"
                  value={nameChangeTransport2}
                  onChange={setNameChangeTransport2}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
                <TextField
                  name="nameChangeTransport2State"
                  type="text"
                  label="Nuevo nombre Tarifa 2 por región"
                  value={nameChangeTransport2State}
                  onChange={setNameChangeTransport2State}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Code Tarifa 3</Text>
              <FormLayout.Group>
                <Select
                  name="nameTransport3"
                  label="Code Tarifa 3"
                  options={options}
                  value={nameTransport3}
                  onChange={setNameTransport3}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                  name="nameChangeTransport3"
                  type="text"
                  label="Nuevo nombre Tarifa 3"
                  value={nameChangeTransport3}
                  onChange={setNameChangeTransport3}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Code Tarifa 4</Text>
              <FormLayout.Group>
                <Select
                  name="nameTransport4"
                  label="Code Tarifa 4"
                  options={options}
                  value={nameTransport4}
                  onChange={setNameTransport4}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                  name="nameChangeTransport4"
                  type="text"
                  label="Nuevo nombre Tarifa 4"
                  value={nameChangeTransport4}
                  onChange={setNameChangeTransport4}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Code Tarifa 5</Text>
              <FormLayout.Group>
                <Select
                  name="nameTransport5"
                  label="Code Tarifa 5"
                  options={options}
                  value={nameTransport5}
                  onChange={setNameTransport5}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                  name="nameChangeTransport5"
                  type="text"
                  label="Nuevo nombre Tarifa 5"
                  value={nameChangeTransport5}
                  onChange={setNameChangeTransport5}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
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
