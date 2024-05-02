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
      paymentMethodName2: "",
      paymentMethodName3: "",
      paymentMethodName4: "",
      paymentMethodName5: "",
      codeRate1: "",
      codeRate2: "",
      codeRate3: "",
      codeRate4: "",
      codeRate5: "",
      codeRate6: "",
      codeRate7: "",
      codeRate8: "",
      codeRate9: "",
      codeRate10: "",
      codeRate11: "",
      codeRate12: "",
      codeRate13: "",
      codeRate14: "",
      codeRate15: "",
      codeRate16: "",
      codeRate17: "",
      codeRate18: "",
      codeRate19: "",
      codeRate20: "",
      country: "",
      cantPayments: "",
      cantRatesPayment1: "",
      cantRatesPayment2: "",
      cantRatesPayment3: "",
      cantRatesPayment4: "",
      cantRatesPayment5: "" 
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
    codeRate6: metafield?.codeRate6 ?? "",
    codeRate7: metafield?.codeRate7 ?? "",
    codeRate8: metafield?.codeRate8 ?? "",
    codeRate9: metafield?.codeRate9 ?? "",
    codeRate10: metafield?.codeRate10 ?? "",
    codeRate11: metafield?.codeRate11 ?? "",
    codeRate12: metafield?.codeRate12 ?? "",
    codeRate13: metafield?.codeRate13 ?? "",
    codeRate14: metafield?.codeRate14 ?? "",
    codeRate15: metafield?.codeRate15 ?? "",
    codeRate16: metafield?.codeRate16 ?? "",
    codeRate17: metafield?.codeRate17 ?? "",
    codeRate18: metafield?.codeRate18 ?? "",
    codeRate19: metafield?.codeRate19 ?? "",
    codeRate20: metafield?.codeRate20 ?? "",
    country: metafield?.country ?? "",
    cantPayments: metafield?.cantPayments ?? "",
    cantRatesPayment1: metafield?.cantRatesPayment1 ?? "",
    cantRatesPayment2: metafield?.cantRatesPayment2 ?? "",
    cantRatesPayment3: metafield?.cantRatesPayment3 ?? "",
    cantRatesPayment4: metafield?.cantRatesPayment4 ?? "",
    cantRatesPayment5: metafield?.cantRatesPayment5 ?? ""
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
  const codeRate6 = formData.get("codeRate6");
  const codeRate7 = formData.get("codeRate7");
  const codeRate8 = formData.get("codeRate8");
  const codeRate9 = formData.get("codeRate9");
  const codeRate10 = formData.get("codeRate10");
  const codeRate11 = formData.get("codeRate11");
  const codeRate12 = formData.get("codeRate12");
  const codeRate13 = formData.get("codeRate13");
  const codeRate14 = formData.get("codeRate14");
  const codeRate15 = formData.get("codeRate15");
  const codeRate16 = formData.get("codeRate16");
  const codeRate17 = formData.get("codeRate17");
  const codeRate18 = formData.get("codeRate18");
  const codeRate19 = formData.get("codeRate19");
  const codeRate20 = formData.get("codeRate20");
  const country = formData.get("country");
  const cantPayments = formData.get("cantPayments");
  const cantRatesPayment1 = formData.get("cantRatesPayment1");
  const cantRatesPayment2 = formData.get("cantRatesPayment2");
  const cantRatesPayment3 = formData.get("cantRatesPayment3");
  const cantRatesPayment4 = formData.get("cantRatesPayment4");
  const cantRatesPayment5 = formData.get("cantRatesPayment5");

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
          codeRate6,
          codeRate7,
          codeRate8,
          codeRate9,
          codeRate10,
          codeRate11,
          codeRate12,
          codeRate13,
          codeRate14,
          codeRate15,
          codeRate16,
          codeRate17,
          codeRate18,
          codeRate19,
          codeRate20,
          country,
          cantPayments,
          cantRatesPayment1,
          cantRatesPayment2,
          cantRatesPayment3,
          cantRatesPayment4,
          cantRatesPayment5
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
  const [codeRate6, setCodeRate6] = useState(loaderData.codeRate6);
  const [codeRate7, setCodeRate7] = useState(loaderData.codeRate7);
  const [codeRate8, setCodeRate8] = useState(loaderData.codeRate8);
  const [codeRate9, setCodeRate9] = useState(loaderData.codeRate9);
  const [codeRate10, setCodeRate10] = useState(loaderData.codeRate10);
  const [codeRate11, setCodeRate11] = useState(loaderData.codeRate11);
  const [codeRate12, setCodeRate12] = useState(loaderData.codeRate12);
  const [codeRate13, setCodeRate13] = useState(loaderData.codeRate13);
  const [codeRate14, setCodeRate14] = useState(loaderData.codeRate14);
  const [codeRate15, setCodeRate15] = useState(loaderData.codeRate15);
  const [codeRate16, setCodeRate16] = useState(loaderData.codeRate16);
  const [codeRate17, setCodeRate17] = useState(loaderData.codeRate17);
  const [codeRate18, setCodeRate18] = useState(loaderData.codeRate18);
  const [codeRate19, setCodeRate19] = useState(loaderData.codeRate19);
  const [codeRate20, setCodeRate20] = useState(loaderData.codeRate20);
  const [country, setCountry] = useState(loaderData.country);
  const [cantPayments, setCantPayments] = useState(loaderData.cantPayments);
  const [cantRatesPayment1, setCantRatesPayment1] = useState(loaderData.cantRatesPayment1);
  const [cantRatesPayment2, setCantRatesPayment2] = useState(loaderData.cantRatesPayment2);
  const [cantRatesPayment3, setCantRatesPayment3] = useState(loaderData.cantRatesPayment3);
  const [cantRatesPayment4, setCantRatesPayment4] = useState(loaderData.cantRatesPayment4);
  const [cantRatesPayment5, setCantRatesPayment5] = useState(loaderData.cantRatesPayment5);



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
    submit({ paymentMethodName1, paymentMethodName2, paymentMethodName3, paymentMethodName4, paymentMethodName5, codeRate1, codeRate2, codeRate3, codeRate4, codeRate5, codeRate6, codeRate7, codeRate8, codeRate9, codeRate10, codeRate11, codeRate12, codeRate13, codeRate14, codeRate15, codeRate16, codeRate17, codeRate18, codeRate19, codeRate20, country, cantPayments, cantRatesPayment1, cantRatesPayment2, cantRatesPayment3, cantRatesPayment4, cantRatesPayment5 }, { method: "post" });
  };

const handleChangeCantPayments = (data) => {

    let valueCantPayment = 0;
    if(parseInt(data) > 5){
      valueCantPayment = 5;
    }else{
      valueCantPayment = data;
    }
  
    setCantPayments(valueCantPayment);
    
}  

const handleChangeCantRatesPayment1 = (data) => {

  let valueCantPayment = 0;
  if(parseInt(data) > 4){
    valueCantPayment = 4;
  }else{
    valueCantPayment = data;
  }

  setCantRatesPayment1(valueCantPayment);
  
} 

const handleChangeCantRatesPayment2 = (data) => {

  let valueCantPayment = 0;
  if(parseInt(data) > 4){
    valueCantPayment = 4;
  }else{
    valueCantPayment = data;
  }

  setCantRatesPayment2(valueCantPayment);
  
} 

const handleChangeCantRatesPayment3 = (data) => {

  let valueCantPayment = 0;
  if(parseInt(data) > 4){
    valueCantPayment = 4;
  }else{
    valueCantPayment = data;
  }

  setCantRatesPayment3(valueCantPayment);
  
} 

const handleChangeCantRatesPayment4 = (data) => {

  let valueCantPayment = 0;
  if(parseInt(data) > 4){
    valueCantPayment = 4;
  }else{
    valueCantPayment = data;
  }

  setCantRatesPayment4(valueCantPayment);
  
} 

const handleChangeCantRatesPayment5 = (data) => {

  let valueCantPayment = 0;
  if(parseInt(data) > 4){
    valueCantPayment = 4;
  }else{
    valueCantPayment = data;
  }

  setCantRatesPayment5(valueCantPayment);
  
} 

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
              <Text variant="headingMd" as="h6">Metodo de pago y Tarifa Pago contra entrega</Text>
              <FormLayout.Group>
                <Select
                  name="paymentMethodName1"
                  label="Nombre metodo de pago asociado"
                  options={optionsPayment}
                  value={paymentMethodName1}
                  onChange={setPaymentMethodName1}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                    name="cantRatesPayment1"
                    type="number"
                    label="Cantidad de rates para el metodo pago a evaluar"
                    value={cantRatesPayment1}
                    onChange={handleChangeCantRatesPayment1}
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
                  name="codeRate1"
                  label="Code del tarifa 1 asociada"
                  options={optionsDelivery}
                  value={codeRate1}
                  onChange={setCodeRate1}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>  
                <Select
                  name="codeRate2"
                  label="Code del tarifa 2 asociada"
                  options={optionsDelivery}
                  value={codeRate2}
                  onChange={setCodeRate2}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>  
                <Select
                  name="codeRate3"
                  label="Code del tarifa 3 asociada"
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
                  label="Code del tarifa 4 asociada"
                  options={optionsDelivery}
                  value={codeRate4}
                  onChange={setCodeRate4}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Metodo de pago y Tarifa 1 Pago en linea</Text>
              <FormLayout.Group>  
                <Select
                  name="paymentMethodName2"
                  label="Nombre metodo de pago asociado"
                  options={optionsPayment}
                  value={paymentMethodName2}
                  onChange={setPaymentMethodName2}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                    name="cantRatesPayment2"
                    type="number"
                    label="Cantidad de rates para el metodo pago a evaluar"
                    value={cantRatesPayment2}
                    onChange={handleChangeCantRatesPayment2}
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
                  name="codeRate5"
                  label="Code del rate 1 asociada"
                  options={optionsDelivery}
                  value={codeRate5}
                  onChange={setCodeRate5}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate6"
                  label="Code del rate 2 asociada"
                  options={optionsDelivery}
                  value={codeRate6}
                  onChange={setCodeRate6}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate7"
                  label="Code del rate 3 asociada"
                  options={optionsDelivery}
                  value={codeRate7}
                  onChange={setCodeRate7}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate8"
                  label="Code del rate 4 asociada"
                  options={optionsDelivery}
                  value={codeRate8}
                  onChange={setCodeRate8}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Metodo de pago y Tarifa 2 Pago en linea</Text>
              <FormLayout.Group>  
                <Select
                  name="paymentMethodName3"
                  label="Nombre metodo de pago asociado"
                  options={optionsPayment}
                  value={paymentMethodName3}
                  onChange={setPaymentMethodName3}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                    name="cantRatesPayment3"
                    type="number"
                    label="Cantidad de rates para el metodo pago a evaluar"
                    value={cantRatesPayment3}
                    onChange={handleChangeCantRatesPayment3}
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
                  name="codeRate9"
                  label="Code del rate 1 asociada"
                  options={optionsDelivery}
                  value={codeRate9}
                  onChange={setCodeRate9}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate10"
                  label="Code del rate 2 asociada"
                  options={optionsDelivery}
                  value={codeRate10}
                  onChange={setCodeRate10}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate11"
                  label="Code del rate 3 asociada"
                  options={optionsDelivery}
                  value={codeRate11}
                  onChange={setCodeRate11}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate12"
                  label="Code del rate 4 asociada"
                  options={optionsDelivery}
                  value={codeRate12}
                  onChange={setCodeRate12}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Metodo de pago y Tarifa 3 Pago en linea</Text>
              <FormLayout.Group>  
                <Select
                  name="paymentMethodName4"
                  label="Nombre metodo de pago asociado"
                  options={optionsPayment}
                  value={paymentMethodName4}
                  onChange={setPaymentMethodName4}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                    name="cantRatesPayment4"
                    type="number"
                    label="Cantidad de rates para el metodo pago a evaluar"
                    value={cantRatesPayment4}
                    onChange={handleChangeCantRatesPayment4}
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
                  name="codeRate13"
                  label="Code del rate 1 asociada"
                  options={optionsDelivery}
                  value={codeRate13}
                  onChange={setCodeRate13}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate14"
                  label="Code del rate 2 asociada"
                  options={optionsDelivery}
                  value={codeRate14}
                  onChange={setCodeRate14}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate15"
                  label="Code del rate 3 asociada"
                  options={optionsDelivery}
                  value={codeRate15}
                  onChange={setCodeRate15}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate16"
                  label="Code del rate 4 asociada"
                  options={optionsDelivery}
                  value={codeRate16}
                  onChange={setCodeRate16}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Metodo de pago y Tarifa 4 Pago en linea</Text>
              <FormLayout.Group>  
                <Select
                  name="paymentMethodName5"
                  label="Nombre metodo de pago asociado"
                  options={optionsPayment}
                  value={paymentMethodName5}
                  onChange={setPaymentMethodName5}
                  disabled={isLoading}
                  requiredIndicator
                />
                <TextField
                    name="cantRatesPayment5"
                    type="number"
                    label="Cantidad de rates para el metodo pago a evaluar"
                    value={cantRatesPayment5}
                    onChange={handleChangeCantRatesPayment5}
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
                  name="codeRate17"
                  label="Code del rate 1 asociada"
                  options={optionsDelivery}
                  value={codeRate17}
                  onChange={setCodeRate17}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate18"
                  label="Code del rate 2 asociada"
                  options={optionsDelivery}
                  value={codeRate18}
                  onChange={setCodeRate18}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate19"
                  label="Code del rate 3 asociada"
                  options={optionsDelivery}
                  value={codeRate19}
                  onChange={setCodeRate19}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate20"
                  label="Code del rate 2 asociada"
                  options={optionsDelivery}
                  value={codeRate20}
                  onChange={setCodeRate20}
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
