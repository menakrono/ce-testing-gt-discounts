import { useState, useEffect, useCallback  } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  TextField,
  Checkbox,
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
  const { id } = params;

  if (id === "new") {
    return {
      paymentMethodName: "",
      country: "",
      selectedTags: "",
      namespaceCobertura: "",
      namespaceCobertura1: "",
      namespaceCobertura2: "",
      keyCobertura: "",
      keyCobertura1: "",
      keyCobertura2: ""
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
    country: metafield?.country ?? "",
    selectedTags: metafield?.selectedTags ?? "",
    namespaceCobertura: metafield?.namespaceCobertura ?? "",
    namespaceCobertura1: metafield?.namespaceCobertura1 ?? "",
    namespaceCobertura2: metafield?.namespaceCobertura2 ?? "",
    keyCobertura: metafield?.keyCobertura ?? "",
    keyCobertura1: metafield?.keyCobertura1 ?? "",
    keyCobertura2: metafield?.keyCobertura2 ?? ""
  });

};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const paymentMethodName = formData.get("paymentMethodName");
  const country = formData.get("country");
  const selectedTags = formData.get("selectedTags");
  const namespaceCobertura = formData.get("namespaceCobertura");
  const namespaceCobertura1 = formData.get("namespaceCobertura1");
  const namespaceCobertura2 = formData.get("namespaceCobertura2");
  const keyCobertura = formData.get("keyCobertura");
  const keyCobertura1 = formData.get("keyCobertura1");
  const keyCobertura2 = formData.get("keyCobertura2");

  const paymentCustomizationInput = {
    functionId,
    title: `Ocultar metodo de pago por cod`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
          paymentMethodName,
          country,
          selectedTags,
          namespaceCobertura,
          namespaceCobertura1,
          namespaceCobertura2,
          keyCobertura,
          keyCobertura1,
          keyCobertura2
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

  const initialListResultLocation = [
    { label: '', value: '' }
  ]
  
  const [result, setResult] = useState(initialListResultLocation);
  const [checked, setChecked] = useState([]);
  const [paymentMethodName, setPaymentMethodName] = useState(loaderData.paymentMethodName);
  const [cobertura, setCobertura] = useState(loaderData.cobertura);
  const [country, setCountry] = useState(loaderData.country);
  const [selectedTags, setSelectedTags] = useState(loaderData.selectedTags);
  const [namespaceCobertura, setNamespaceCobertura] = useState(loaderData.namespaceCobertura);
  const [namespaceCobertura1, setNamespaceCobertura1] = useState(loaderData.namespaceCobertura1);
  const [namespaceCobertura2, setNamespaceCobertura2] = useState(loaderData.namespaceCobertura2);
  const [keyCobertura, setKeyCobertura] = useState(loaderData.keyCobertura);
  const [keyCobertura1, setKeyCobertura1] = useState(loaderData.keyCobertura1);
  const [keyCobertura2, setKeyCobertura2] = useState(loaderData.keyCobertura2);

  useEffect(() => {
    if (loaderData) {
      setCountry(loaderData.country);
      setSelectedTags(loaderData.selectedTags == "undefined"?"":loaderData.selectedTags);
      setNamespaceCobertura(loaderData.namespaceCobertura);
      setNamespaceCobertura1(loaderData.namespaceCobertura1);
      setNamespaceCobertura2(loaderData.namespaceCobertura2);
      setKeyCobertura(loaderData.keyCobertura);
      setKeyCobertura1(loaderData.keyCobertura1);
      setKeyCobertura2(loaderData.keyCobertura2);
      let archivoRates = "";
      let fieldFileConfiguration = [];
      switch(loaderData.country){
        case 'Colombia':
          archivoRates = "https://cdn.shopify.com/s/files/1/0275/8420/0792/files/colombia_9ff89b86-6bec-4d9e-9f9a-f1dbe6fb433d.csv?v=1701357343";
          fieldFileConfiguration = [
            {
              "level_1": 0,
              "level_2": 1,
              "coverage": 2
            }
          ]
          break;
        case 'Peru':
          archivoRates = "https://cdn.shopify.com/s/files/1/0351/6602/7916/files/urbano_3.csv?v=1679586843";
          break;
        case 'Chile':
          archivoRates = "https://cdn.shopify.com/s/files/1/0833/2191/3655/files/BX-_GEO_DATA_BLUE_EXPRESS_-_COD_2.csv?v=1700612156";
          fieldFileConfiguration = [
            {
              "level_1": 3,
              "level_2": 2,
              "level_3": 1,
              "level_4": 5,
              "zip": 0,
              "coverage": 6
            }
          ]
          break;
        case 'Mexico':    
          archivoRates = "https://cdn.shopify.com/s/files/1/0270/9625/2476/files/coloniasMexico6_2.csv?v=1637250679"; 
          fieldFileConfiguration = [
            {
              "level_1": 0,
              "level_2": 1,
              "level_3": 2,
              "zip": 3,
              "coverage": 4
            }
          ] 
          break;
        case 'Costa Rica':
          archivoRates = ""
          break;
        case 'Venezuela':
          archivoRates = ""
          break;
        default: 
          archivoRates = ""
          break;  
      }
      
      fetch(archivoRates)
      .then((response) => response.text())
      .then((data) =>{
            let allRows = data.split(/\r?\n|\r/);
            let checkboxesArray = [];
            let checkboxesCityChecked = "";
            let levelCoveragePosition = 0;
            let coveragePosition = 0;
            let countRows = 0;
            
            switch(loaderData.country){
              case 'Colombia':
                fieldFileConfiguration.find(element => {
                  levelCoveragePosition = element.level_2;
                  coveragePosition = element.coverage
                });
                break;
              case 'Peru':
                break;  
              case 'Chile':
                fieldFileConfiguration.find(element => {
                  levelCoveragePosition = element.level_4;
                  coveragePosition = element.coverage
                });
                break;  
              case 'Mexico':    
                fieldFileConfiguration.find(element => {
                  levelCoveragePosition = element.level_3;
                  coveragePosition = element.coverage
                });
                break;  
              case 'Costa Rica':  
                break;
              case 'Venezuela':
                break;
              default:
                console.log("ninguna")
                break;   
            }
            for (let singleRow = 0; singleRow < allRows.length; singleRow++) {
              let rowCells = allRows[singleRow].match(/\,/gm) != null?allRows[singleRow].split(','):allRows[singleRow].split(';');
              if(singleRow > 0){
                if(rowCells[levelCoveragePosition] != undefined && rowCells[levelCoveragePosition] != null && rowCells[levelCoveragePosition] != ""){
                  if(typeof coveragePosition === "number"){
                    if(rowCells[coveragePosition] == "NO"){
                      countRows += 1;
                      checkboxesArray.push({label: rowCells[levelCoveragePosition], value: rowCells[levelCoveragePosition]})
                      checkboxesCityChecked = checkboxesCityChecked + '"' +rowCells[levelCoveragePosition] + '",'
                    }
                  }
                }

              }
            }
            const resultList = [...checkboxesArray];
            setResult(resultList)
            setCobertura(checkboxesCityChecked)
          });
    }
  }, [loaderData]);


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
    submit({ paymentMethodName, country, selectedTags, namespaceCobertura, namespaceCobertura1, namespaceCobertura2, keyCobertura, keyCobertura1, keyCobertura2 }, { method: "post" });
  };

const handleChangeTags = useCallback((data) => {
    let splitData = data.split(",")
    setSelectedTags(splitData)
})  

useEffect(() => {
    if (actionData?.errors.length === 0) {
      open("shopify:admin/settings/payments/customizations", "_top");
    }
  }, [actionData?.errors]);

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
    {label: 'Paga a Crédito o Débito', value: 'Paga a Crédito o Débito'}
];

const countries = [
  {label: 'Selecciona el pais', value: ''},
  {label: 'Chile', value: 'Chile'},
  {label: 'México', value: 'Mexico'},
  {label: 'Colombia', value: 'Colombia'}
];


return (
  <Page
    title="Ocultar metodo de pago por cobertura"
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
                <Select
                  name="paymentMethodName"
                  label="Code Tarifa a ocultar"
                  options={options}
                  value={paymentMethodName}
                  onChange={setPaymentMethodName}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="Tags" value={selectedTags} onChange={handleChangeTags} autoComplete="on" />
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="Namespace Metafield Shop Cobertura Uno" value={namespaceCobertura} onChange={setNamespaceCobertura} autoComplete="on"/>
                <TextField label="key Metafield Shop Cobertura Uno" value={keyCobertura} onChange={setKeyCobertura} autoComplete="on"/>
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="Namespace Metafield Shop Cobertura Dos" value={namespaceCobertura1} onChange={setNamespaceCobertura1} autoComplete="on"/>
                <TextField label="key Metafield Shop Cobertura Dos" value={keyCobertura1} onChange={setKeyCobertura1} autoComplete="on"/>
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="Namespace Metafield Shop Cobertura Tres" value={namespaceCobertura2} onChange={setNamespaceCobertura2} autoComplete="on"/>
                <TextField label="key Metafield Shop Cobertura Tres" value={keyCobertura2} onChange={setKeyCobertura2} autoComplete="on"/>
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="Cobertura" value={cobertura} onChange={setCobertura} autoComplete="on" multiline={4}/>
              </FormLayout.Group>
            </FormLayout>
          </Form>
        </Card>
      </Layout.Section>
    </Layout>
  </Page>
);
}
