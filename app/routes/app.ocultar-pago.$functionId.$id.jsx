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
import { json, redirect } from "@remix-run/node";

import { authenticate } from "../shopify.server";

// This is a server-side function that provides data to the component when rendering.
export const loader = async ({ params, request }) => {
  const { id } = params;

  // If the ID is `new`, then we are creating a new customization and there's no data to load.
  if (id === "new") {
    return {
      paymentMethodName: "",
      paymentMethodName1: "",
      paymentMethodName2: "",
      paymentMethodName3: "",
      country: "",
      cantPayments: 0
    };
  }

  const { admin } = await authenticate.admin(request);
  const response = await admin.graphql(
    `#graphql
      query getPaymentCustomization($id: ID!) {
        paymentCustomization(id: $id) {
          id
          metafield(namespace: "$app:checkout-extensibility-chile", key: "function-configuration") {
            value
          }
        }
      }`,
    {
      variables: {
        id: `gid://shopify/PaymentCustomization/${id}`,
      },
    }
  );

  const responseJson = await response.json();
  const metafield =
    responseJson.data.paymentCustomization?.metafield?.value &&
    JSON.parse(responseJson.data.paymentCustomization.metafield.value);

  return json({
    paymentMethodName: metafield?.paymentMethodName ?? "",
    paymentMethodName1: metafield?.paymentMethodName1 ?? "",
    paymentMethodName2: metafield?.paymentMethodName2 ?? "",
    paymentMethodName3: metafield?.paymentMethodName3 ?? "",
    country: metafield?.country ?? "",
    cantPayments: metafield?.cantPayments ?? "",
  });
};

// This is a server-side action that is invoked when the form is submitted.
// It makes an admin GraphQL request to create a payment customization.
export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const paymentMethodName = formData.get("paymentMethodName");
  const paymentMethodName1 = formData.get("paymentMethodName1");
  const paymentMethodName2 = formData.get("paymentMethodName2");
  const paymentMethodName3 = formData.get("paymentMethodName3");
  const country = formData.get("country");
  const cantPayments = formData.get("cantPayments");

  const paymentCustomizationInput = {
    functionId,
    title: `Ocultar metodo de pago`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          paymentMethodName,
          paymentMethodName1,
          paymentMethodName2,
          paymentMethodName3,
          country,
          cantPayments
        }),
      },
    ],
  };

  // If the ID is `new`, then we're creating a new customization. Otherwise, we will use the update mutation.
  if (id === "new") {
    const response = await admin.graphql(
      `#graphql
        mutation createPaymentCustomization($input: PaymentCustomizationInput!) {
          paymentCustomizationCreate(paymentCustomization: $input) {
            paymentCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          input: paymentCustomizationInput,
        },
      }
    );

    const responseJson = await response.json();
    const errors = responseJson.data.paymentCustomizationCreate?.userErrors;

    return json({ errors });
  } else {
    const response = await admin.graphql(
      `#graphql
        mutation updatePaymentCustomization($id: ID!, $input: PaymentCustomizationInput!) {
          paymentCustomizationUpdate(id: $id, paymentCustomization: $input) {
            paymentCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          id: `gid://shopify/PaymentCustomization/${id}`,
          input: paymentCustomizationInput,
        },
      }
    );

    const responseJson = await response.json();
    const errors = responseJson.data.paymentCustomizationUpdate?.userErrors;

    return json({ errors });
  }
};

// This is the client-side component that renders the form.
export default function PaymentCustomization() {
  const submit = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();
  const [paymentMethodName, setPaymentMethodName] = useState(
    loaderData.paymentMethodName
  );
  const [paymentMethodName1, setPaymentMethodName1] = useState(
    loaderData.paymentMethodName1
  );
  const [paymentMethodName2, setPaymentMethodName2] = useState(
    loaderData.paymentMethodName2
  );
  const [paymentMethodName3, setPaymentMethodName3] = useState(
    loaderData.paymentMethodName3
  );
  const [country, setCountry] = useState(
    loaderData.country
  );
  const [cantPayments, setCantPayments] = useState(
    loaderData.cantPayments
  );

  const isLoading = navigation.state === "submitting";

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
    submit({ paymentMethodName, paymentMethodName1, paymentMethodName2, paymentMethodName3, country, cantPayments }, { method: "post" });
  };

  const handleChangeCantPayments = (data) => {

    let valueCantPayment = 0;
    if(parseInt(data) > 4){
      valueCantPayment = 4;
    }else{
      valueCantPayment = data;
    }
  
    setCantPayments(valueCantPayment);
    
  }

  useEffect(() => { 
    if (actionData?.errors.length === 0) {
      open("shopify:admin/settings/payments/customizations", "_top");
    }
  }, [actionData?.errors]);

  const countries = [
    {label: 'Selecciona el pais', value: ''},
    {label: 'Chile', value: 'Chile'},
    {label: 'México', value: 'Mexico'},
    {label: 'Colombia', value: 'Colombia'},
    {label: 'Perú', value: 'Peru'}
  ];

  const options = [
    {label: 'Seleccionar una transportadora', value: ''}, 
    {label: 'Bank Deposit', value: 'Bank Deposit'},
    {label: 'Cash on Delivery (COD)', value:'Cash on Delivery (COD)'},
    {label: '(for testing) Bogus Gateway', value:'(for testing) Bogus Gateway'},
    {label: 'Kreditime', value:'Kreditime'},
    {label: 'PayPal', value: 'PayPal'},
    {label: 'Paypal (draft)', value: 'Paypal (draft)'},
    {label: 'Aplazo - Paga en 5 plazos sin tarjeta de crédito', value: 'Aplazo - Paga en 5 plazos sin tarjeta de crédito'},
    {label: 'Aplazo (draft)', value: 'Aplazo (draft)'},
    {label: 'Credit and debit card payments', value: 'Credit and debit card payments'},
    {label: 'Checkout Mercado Pago', value: 'Checkout Mercado Pago'},
    {label: 'FLOW', value: 'FLOW'},
    {label: 'MercadoPago', value: 'MercadoPago'},
    {label: 'Venti', value: 'Venti'},
    {label: 'Paga a Crédito o Débito', value: 'Paga a Crédito o Débito'},
    {label: 'culqi', value: 'culqi'},
  ];

  return (
    <Page
      title="Ocultar metodo de pago"
      backAction={{
        content: "Payment customizations",
        onAction: () =>
          open("shopify:admin/settings/payments/customizations", "_top"),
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
                      name="cantPayments"
                      type="number"
                      label="Cantidad de metodo de pago a evaluar"
                      value={cantPayments}
                      onChange={handleChangeCantPayments}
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
                    name="paymentMethodName"
                    label="Payment method"
                    options={options}
                    value={paymentMethodName}
                    onChange={setPaymentMethodName}
                    disabled={isLoading}
                    requiredIndicator
                  />
                </FormLayout.Group>
                <FormLayout.Group>
                  <Select
                    name="paymentMethodName1"
                    label="Payment method"
                    options={options}
                    value={paymentMethodName1}
                    onChange={setPaymentMethodName1}
                    disabled={isLoading}
                    requiredIndicator
                  />
                </FormLayout.Group>
                <FormLayout.Group>
                  <Select
                    name="paymentMethodName"
                    label="Payment method"
                    options={options}
                    value={paymentMethodName2}
                    onChange={setPaymentMethodName2}
                    disabled={isLoading}
                    requiredIndicator
                  />
                </FormLayout.Group>
                <FormLayout.Group>
                  <Select
                    name="paymentMethodName"
                    label="Payment method"
                    options={options}
                    value={paymentMethodName3}
                    onChange={setPaymentMethodName3}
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
