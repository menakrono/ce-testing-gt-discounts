import { useState, useEffect } from "react";
import {
  Banner,
  Box,
  Card,
  Checkbox,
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
      changeNamePaymentMethod1: "",
      country: "",
      cantPayments: ""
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
    changeNamePaymentMethod1: metafield?.changeNamePaymentMethod1 ?? "",
    country:  metafield?.country ?? "",
    cantPayments:  metafield?.cantPayments ?? ""
  });

};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const paymentMethodName1 = formData.get("paymentMethodName1");
  const changeNamePaymentMethod1 = formData.get("changeNamePaymentMethod1");
  const country = formData.get("country");
  const cantPayments = formData.get("cantPayments");

  const paymentCustomizationInput = {
    functionId,
    title: `Cambiar nombre de metodo de pago`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          paymentMethodName1,
          changeNamePaymentMethod1,
          cantPayments,
          country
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
  const [changeNamePaymentMethod1, setChangeNamePaymentMethod1] = useState(loaderData.changeNamePaymentMethod1);
  const [cantPayments, setCantPayments] = useState(loaderData.cantPayments);
  const [country, setCountry] = useState(loaderData.country);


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
    submit({ paymentMethodName1, changeNamePaymentMethod1, country, cantPayments }, { method: "post" });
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
    {label: 'culqi', value: 'culqi'},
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
  if(parseInt(data) > 1){
    valueCantPayment = 1;
  }else{
    valueCantPayment = data;
  }
  setCantPayments(valueCantPayment);
  
}


return (
  <Page
    title="Cambiar nombre de metodo de pago"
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
              <FormLayout.Group>  
                <Select
                  name="paymentMethodName1"
                  label="Nombre metodo de pago a cambiar"
                  options={optionsPayment}
                  value={paymentMethodName1}
                  onChange={setPaymentMethodName1}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                  name="changeNamePaymentMethod1"
                  type="text"
                  label="Nuevo nombre Metodo de pago COD"
                  value={changeNamePaymentMethod1}
                  onChange={setChangeNamePaymentMethod1}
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
