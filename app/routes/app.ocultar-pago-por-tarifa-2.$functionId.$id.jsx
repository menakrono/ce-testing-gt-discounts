import { useState, useEffect } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  Select,
  Text,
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
  const { id } = params;

  if (id === "new") {
    return {
      paymentMethodName1: "",
      paymentMethodName2: "",
      paymentMethodName3: "",
      paymentMethodName4: "",
      paymentMethodName5: "",
      codeRate1: "",
      codeRate2: "",
      codeRate3: "",
      codeRate4: "",
      codeRate5: "",
      country: "",
      cantPayments: "",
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
    paymentMethodName1: metafield?.paymentMethodName1 ?? "",
    paymentMethodName2: metafield?.paymentMethodName2 ?? "",
    paymentMethodName3: metafield?.paymentMethodName3 ?? "",
    paymentMethodName4: metafield?.paymentMethodName4 ?? "",
    paymentMethodName5: metafield?.paymentMethodName5 ?? "",
    codeRate1: metafield?.codeRate1 ?? "",
    codeRate2: metafield?.codeRate2 ?? "",
    codeRate3: metafield?.codeRate3 ?? "",
    codeRate4: metafield?.codeRate4 ?? "",
    codeRate5: metafield?.codeRate5 ?? "",
    country: metafield?.country ?? "",
    cantPayments: metafield?.cantPayments ?? "",
  });

};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const paymentMethodName1 = formData.get("paymentMethodName1");
  const paymentMethodName2 = formData.get("paymentMethodName2");
  const paymentMethodName3 = formData.get("paymentMethodName3");
  const paymentMethodName4 = formData.get("paymentMethodName4");
  const paymentMethodName5 = formData.get("paymentMethodName5");
  const codeRate1 = formData.get("codeRate1");
  const codeRate2 = formData.get("codeRate2");
  const codeRate3 = formData.get("codeRate3");
  const codeRate4 = formData.get("codeRate4");
  const codeRate5 = formData.get("codeRate5");
  const country = formData.get("country");
  const cantPayments = formData.get("cantPayments");

  const paymentCustomizationInput = {
    functionId,
    title: `Ocultar metodo de pago por tarifa seleccionada`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          paymentMethodName1,
          paymentMethodName2,
          paymentMethodName3,
          paymentMethodName4,
          paymentMethodName5,
          codeRate1,
          codeRate2,
          codeRate3,
          codeRate4,
          codeRate5,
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



export default function PaymentCustomization() {
  const submit = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();

  const [paymentMethodName1, setPaymentMethodName1] = useState(loaderData.paymentMethodName1);
  const [paymentMethodName2, setPaymentMethodName2] = useState(loaderData.paymentMethodName2);
  const [paymentMethodName3, setPaymentMethodName3] = useState(loaderData.paymentMethodName3);
  const [paymentMethodName4, setPaymentMethodName4] = useState(loaderData.paymentMethodName4);
  const [paymentMethodName5, setPaymentMethodName5] = useState(loaderData.paymentMethodName5);
  const [codeRate1, setCodeRate1] = useState(loaderData.codeRate1);
  const [codeRate2, setCodeRate2] = useState(loaderData.codeRate2);
  const [codeRate3, setCodeRate3] = useState(loaderData.codeRate3);
  const [codeRate4, setCodeRate4] = useState(loaderData.codeRate4);
  const [codeRate5, setCodeRate5] = useState(loaderData.codeRate5);
  const [country, setCountry] = useState(loaderData.country);
  const [cantPayments, setCantPayments] = useState(loaderData.cantPayments);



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
    submit({ paymentMethodName1, paymentMethodName2, paymentMethodName3, paymentMethodName4, paymentMethodName5, codeRate1, codeRate2, codeRate3, codeRate4, codeRate5, country, cantPayments }, { method: "post" });
}; 

useEffect(() => {
    if (actionData?.errors.length === 0) {
      open("shopify:admin/settings/payments/customizations", "_top");
    }
  }, [actionData?.errors]);

  const optionsPayment = [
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
    {label: 'culqi', value: 'culqi'}
  ];

const optionsDelivery = [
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

const handleChangeCantPayments = (data) => {

    let valueCantPayment = 0;
    if(parseInt(data) > 5){
      valueCantPayment = 5;
    }else{
      valueCantPayment = data;
    }
  
    setCantPayments(valueCantPayment);
    
}  

return (
  <Page
    title="Ocultar metodo de pago por tarifa seleccionada"
    backAction={{
      content: "Payment customizations",
      onAction: () => open('shopify:admin/settings/payments/customizations', '_top')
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
              <Text variant="headingMd" as="h6">Metodo de pagos</Text>
              <FormLayout.Group>
                <Select
                  name="paymentMethodName1"
                  label="Nombre metodo de pago 1"
                  options={optionsPayment}
                  value={paymentMethodName1}
                  onChange={setPaymentMethodName1}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="paymentMethodName2"
                  label="Nombre metodo de pago 2"
                  options={optionsPayment}
                  value={paymentMethodName2}
                  onChange={setPaymentMethodName2}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="paymentMethodName3"
                  label="Nombre metodo de pago 3"
                  options={optionsPayment}
                  value={paymentMethodName3}
                  onChange={setPaymentMethodName3}
                  disabled={isLoading}
                  requiredIndicator
                />  
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="paymentMethodName4"
                  label="Nombre metodo de pago 4"
                  options={optionsPayment}
                  value={paymentMethodName4}
                  onChange={setPaymentMethodName4}
                  disabled={isLoading}
                  requiredIndicator
                /> 
                <Select
                  name="paymentMethodName5"
                  label="Nombre metodo de pago 5"
                  options={optionsPayment}
                  value={paymentMethodName5}
                  onChange={setPaymentMethodName5}
                  disabled={isLoading}
                  requiredIndicator
                /> 
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Tarifas</Text>
              <FormLayout.Group>
                <Select
                  name="codeRate1"
                  label="Code de tarifa 1 pago contra entrega"
                  options={optionsDelivery}
                  value={codeRate1}
                  onChange={setCodeRate1}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="codeRate2"
                  label="Code de tarifa online 1"
                  options={optionsDelivery}
                  value={codeRate2}
                  onChange={setCodeRate2}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="codeRate3"
                  label="Code de tarifa online 2"
                  options={optionsDelivery}
                  value={codeRate3}
                  onChange={setCodeRate3}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate4"
                  label="Code de tarifa online 3"
                  options={optionsDelivery}
                  value={codeRate4}
                  onChange={setCodeRate4}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="codeRate5"
                  label="Code de tarifa online 4"
                  options={optionsDelivery}
                  value={codeRate5}
                  onChange={setCodeRate5}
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
