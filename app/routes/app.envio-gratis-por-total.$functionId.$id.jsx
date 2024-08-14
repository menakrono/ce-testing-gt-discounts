import { useEffect, useMemo, useState, useCallback } from "react";
import { json } from "@remix-run/node";
import { useForm, useField } from "@shopify/react-form";
import { useAppBridge } from "@shopify/app-bridge-react";
import { Redirect } from "@shopify/app-bridge/actions";
import { CurrencyCode } from "@shopify/react-i18n";
import {
  Form,
  useActionData,
  useNavigation,
  useSubmit,
  useLoaderData,
} from "@remix-run/react";
import {
  ActiveDatesCard,
  CombinationCard,
  DiscountClass,
  MethodCard,
  onBreadcrumbAction,
} from "@shopify/discount-app-components";
import {
  Banner,
  Card,
  Text,
  Layout,
  Page,
  PageActions,
  TextField,
  BlockStack,
  Grid,
  Checkbox,
  Select
} from "@shopify/polaris";

import shopify from "../shopify.server";
import { authenticate } from "../shopify.server";

export const loader = async ({ params, request }) => {
  const { id } = params;

  if (id === "new") {
    return {
      title: "",
      method: "",
      code: "",
      combinesWith: "",
      usageLimit: "",
      appliesOncePerCustomer: "",
      startsAt: "",
      endsAt: "",
      configuration: {
        totalBuy: "0",
        percentage: "0",
      }
    };
  }

  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
      query getDiscount($id: ID!) {
        discountNode(id: $id) {
          id
          discount {
            ... on DiscountAutomaticApp {
              title,
              asyncUsageCount,
              status,
              discountClass,
              startsAt,
              endsAt,
              combinesWith {
                orderDiscounts,
                productDiscounts,
                shippingDiscounts
              },
              appDiscountType {
                title,
                description
              }
            }
          }
          metafield(namespace: "$app:checkout-hoff-discounts", key: "function-configuration") {
            id,
            value
          }
        }
      }`,
    {
      variables: {
        id: `gid://shopify/DiscountAutomaticNode/${id}`,
      },
    }
  );


  const responseJson = await response.json();
  const metafield =
    responseJson.data.discountNode?.metafield?.value &&
    JSON.parse(responseJson.data.discountNode.metafield.value);

  return json({
    metafieldID: responseJson.data.discountNode?.metafield?.id,
    totalBuy: metafield?.totalBuy ?? "",
    percentage: metafield?.percentage ?? "",
    codeRate1FreeShippingApply: metafield?.codeRate1FreeShippingApply ?? "",
    codeRate2FreeShippingApply: metafield?.codeRate2FreeShippingApply ?? "",
    codeRate3FreeShippingApply: metafield?.codeRate3FreeShippingApply ?? "",
    codeRate4FreeShippingApply: metafield?.codeRate4FreeShippingApply ?? "",
    codeRate5FreeShippingApply: metafield?.codeRate5FreeShippingApply ?? "",
    statusFreeShipping: metafield?.statusFreeShipping ?? "",
    selectedTags: metafield?.selectedTags ?? "",
    selectedTagsCustomer: metafield?.selectedTagsCustomer ?? "",
    statusFreeForTagShipping: metafield?.statusFreeForTagShipping ?? "",
    cantProducts: metafield?.cantProducts ?? "",
    statusFreeForCantProductShipping: metafield?.statusFreeForCantProductShipping ?? "",
    statusMicrotarifario: metafield?.statusMicrotarifario ?? "",
    messageMicrotarifario: metafield?.messageMicrotarifario ?? "",
    statusForSuscription: metafield?.statusForSuscription ?? "",
    percentageSuscriptor: metafield?.percentageSuscriptor ?? "",
    messageSuscriptor: metafield?.messageSuscriptor ?? "",
    codeRate1: metafield?.codeRate1 ?? "",
    codeRate2: metafield?.codeRate2 ?? "",
    codeRate3: metafield?.codeRate3 ?? "",
    dataRates: metafield?.dataRates ?? "",
    statusClientAbandonedCartShipping: metafield?.statusClientAbandonedCartShipping ?? "",
    tagProductFreeShipping: metafield?.tagProductFreeShipping ?? "",
    tagExcluyenFreeShipping: metafield?.tagExcluyenFreeShipping ?? "",
    tagCustomerAbandonedCartFreeShipping: metafield?.tagCustomerAbandonedCartFreeShipping ?? "",
    tagCustomerSuscriptorExcluyenFreeShipping: metafield?.tagCustomerSuscriptorExcluyenFreeShipping ?? "",
    discountTitle: responseJson.data.discountNode?.discount?.title,
    combinesWith: {
      orderDiscounts: responseJson.data.discountNode?.discount?.combinesWith.orderDiscounts,
      productDiscounts: responseJson.data.discountNode?.discount?.combinesWith.productDiscounts,
    },
    startDate: responseJson.data.discountNode?.discount?.startsAt,
    endDate: responseJson.data.discountNode?.discount?.endsAt,
    discountCode: responseJson.data.discountNode?.discount?.discountCode,
    discountMethod: responseJson.data.discountNode?.discount?.discountMethod,
    
  });
  
};

// This is a server-side action that is invoked when the form is submitted.
// It makes an admin GraphQL request to create a discount.
export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await shopify.authenticate.admin(request);
  const formData = await request.formData();

  const {
    title,
    combinesWith,
    startsAt,
    endsAt,
    totalBuy,
    percentage,
    metafieldID,
    statusFreeShipping,
    selectedTags,
    selectedTagsCustomer,
    statusFreeForTagShipping ,
    statusFreeForCantProductShipping,
    cantProducts,
    statusMicrotarifario,
    codeRate1,
    codeRate2,
    codeRate3,
    codeRate1FreeShippingApply,
    codeRate2FreeShippingApply,
    codeRate3FreeShippingApply,
    codeRate4FreeShippingApply,
    codeRate5FreeShippingApply,
    messageMicrotarifario,
    dataRates,
    statusClientAbandonedCartShipping,
    statusForSuscription,
    messageSuscriptor,
    tagProductFreeShipping,
    tagExcluyenFreeShipping,
    tagCustomerAbandonedCartFreeShipping,
    tagCustomerSuscriptorExcluyenFreeShipping
  } = JSON.parse(formData.get("discount"));


  const baseDiscount = {
    functionId,
    title,
    combinesWith,
    startsAt: new Date(startsAt),
    endsAt: endsAt && new Date(endsAt)
  };

  const discountCustomizationInput = {
    ...baseDiscount,
    metafields: [
      {
        id: metafieldID,
        type: "json",
        value: JSON.stringify({
          totalBuy: totalBuy,
          percentage: percentage,
          statusFreeShipping: statusFreeShipping,
          selectedTags: selectedTags,
          selectedTagsCustomer: selectedTagsCustomer,
          statusFreeForTagShipping: statusFreeForTagShipping,
          statusFreeForCantProductShipping: statusFreeForCantProductShipping,
          cantProducts: cantProducts,
          codeRate1FreeShippingApply: codeRate1FreeShippingApply,
          codeRate2FreeShippingApply: codeRate2FreeShippingApply,
          codeRate3FreeShippingApply: codeRate3FreeShippingApply,
          codeRate4FreeShippingApply: codeRate4FreeShippingApply,
          codeRate5FreeShippingApply: codeRate5FreeShippingApply,
          statusMicrotarifario: statusMicrotarifario,
          codeRate1: codeRate1,
          codeRate2: codeRate2,
          codeRate3: codeRate3,
          messageMicrotarifario: messageMicrotarifario,
          dataRates: dataRates,
          statusClientAbandonedCartShipping: statusClientAbandonedCartShipping,
          statusForSuscription: statusForSuscription,
          messageSuscriptor: messageSuscriptor,
          tagProductFreeShipping: tagProductFreeShipping,
          tagExcluyenFreeShipping: tagExcluyenFreeShipping,
          tagCustomerAbandonedCartFreeShipping: tagCustomerAbandonedCartFreeShipping,
          tagCustomerSuscriptorExcluyenFreeShipping: tagCustomerSuscriptorExcluyenFreeShipping
        }),
      },
    ],
  };

  const response = await admin.graphql(
    `#graphql
        mutation UpdateAutomaticDiscount($id: ID!, $discount: DiscountAutomaticAppInput!) {
          discountUpdate: discountAutomaticAppUpdate(id: $id, automaticAppDiscount: $discount) {
            automaticAppDiscount{
              discountId
            } 
            userErrors {
              message
              field
            }
          }
        }`,
    {
      variables: {
        id: `gid://shopify/DiscountAutomaticNode/${id}`,
        discount: discountCustomizationInput,
      },
    }
  );

  const responseJson = await response.json();
  const errors = responseJson.data.discountUpdate?.userErrors;
  return json({ errors });
    
};

// This is the React component for the page.
export default function EnvioGratis() {
  const submit = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();
  const app = useAppBridge();
  const todaysDate = useMemo(() => new Date(), []);

  console.log(loaderData);

  const [totalBuy, setTotalBuy] = useState(loaderData.totalBuy);
  const [discountTitle, setDiscountTitle] = useState(loaderData.discountTitle);
  const [combinesWith, setCombinesWith] = useState({orderDiscounts: loaderData.combinesWith.orderDiscounts, productDiscounts: loaderData.combinesWith.productDiscounts});
  const [startTime, setStartTime] = useState(loaderData.startDate);
  const [endTime, setEndTime] = useState(loaderData.endDate);
  const [discountMethod, setDiscountMethod] = useState(loaderData.discountMethod);
  const [checkedShippingFree, setCheckedShippingFree] = useState(loaderData.statusFreeShipping);
  const [checkedShippingForTagFree, setCheckedShippingForTagFree] = useState(loaderData.statusFreeForTagShipping); 
  const [checkedStatusMicrotarifario, setCheckedStatusMicrotarifario] = useState(loaderData.statusMicrotarifario); 
  const [arrayTags, setArrayTags] = useState(loaderData.selectedTags.toString());
  const [arrayCustomerTags, setArrayCustomerTags] = useState(loaderData.selectedTagsCustomer.toString());
  const [cantProducts, setCantProducts] = useState(loaderData.cantProducts);
  const [checkedShippingForCantProductFree, setCheckedShippingForCantProductFree] = useState(loaderData.statusFreeForCantProductShipping);
  const [codeRate1, setCodeRate1] = useState(loaderData.codeRate1);
  const [codeRate2, setCodeRate2] = useState(loaderData.codeRate2);
  const [codeRate3, setCodeRate3] = useState(loaderData.codeRate3);
  const [codeRate1FreeShippingApply, setCodeRate1FreeShippingApply] = useState(loaderData.codeRate1FreeShippingApply);
  const [codeRate2FreeShippingApply, setCodeRate2FreeShippingApply] = useState(loaderData.codeRate2FreeShippingApply);
  const [codeRate3FreeShippingApply, setCodeRate3FreeShippingApply] = useState(loaderData.codeRate3FreeShippingApply);
  const [codeRate4FreeShippingApply, setCodeRate4FreeShippingApply] = useState(loaderData.codeRate4FreeShippingApply);
  const [codeRate5FreeShippingApply, setCodeRate5FreeShippingApply] = useState(loaderData.codeRate5FreeShippingApply);
  const [checkedClientAbandonedCartShipping, setClientAbandonedCartShipping] = useState(loaderData.statusClientAbandonedCartShipping);  
  const [dataRates, setDataRates] = useState(loaderData.dataRates);
  const [tagProductFreeShipping, setTagProductFreeShipping] = useState(loaderData.tagProductFreeShipping);
  const [tagExcluyenFreeShipping, setTagExcluyenFreeShipping] = useState(loaderData.tagExcluyenFreeShipping);
  const [tagCustomerAbandonedCartFreeShipping, setTagCustomerAbandonedCartFreeShipping] = useState(loaderData.tagCustomerAbandonedCartFreeShipping);
  const [tagCustomerSuscriptorExcluyenFreeShipping, setTagCustomerSuscriptorFreeShipping] = useState(loaderData.tagCustomerSuscriptorExcluyenFreeShipping);
  const [checkedStatusForSuscription, setStatusForSuscription] = useState(loaderData.statusForSuscription);
  const [messageSuscriptor, setMessageSuscriptor] = useState(loaderData.messageSuscriptor);
  
  const [messageMicrotarifario, setMessageMicrotarifario] = useState(loaderData.messageMicrotarifario);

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
    const discount = {
        title: discountTitle != undefined?discountTitle:"",
        combinesWith:combinesWith,
        startsAt: startTime != undefined?startTime:todaysDate,
        endsAt: endTime != undefined?endTime:null,
        totalBuy: parseFloat(totalBuy),
        percentage: parseFloat(100),
        metafieldID: loaderData.metafieldID,
        statusFreeShipping: checkedShippingFree,
        selectedTags: arrayTags.split(","),
        selectedTagsCustomer: arrayCustomerTags.split(","),
        statusFreeForTagShipping: checkedShippingForTagFree,
        cantProducts: cantProducts,
        statusFreeForCantProductShipping: checkedShippingForCantProductFree,
        statusMicrotarifario: checkedStatusMicrotarifario,
        codeRate1: codeRate1,
        codeRate2: codeRate2,
        codeRate3: codeRate3,
        codeRate1FreeShippingApply: codeRate1FreeShippingApply,
        codeRate2FreeShippingApply: codeRate2FreeShippingApply,
        codeRate3FreeShippingApply: codeRate3FreeShippingApply,
        codeRate4FreeShippingApply: codeRate4FreeShippingApply,
        codeRate5FreeShippingApply: codeRate5FreeShippingApply,
        messageMicrotarifario: messageMicrotarifario,
        dataRates: dataRates,
        statusClientAbandonedCartShipping: checkedClientAbandonedCartShipping,
        statusForSuscription: checkedStatusForSuscription,
        messageSuscriptor: messageSuscriptor,
        tagProductFreeShipping: tagProductFreeShipping,
        tagExcluyenFreeShipping: tagExcluyenFreeShipping,
        tagCustomerAbandonedCartFreeShipping: tagCustomerAbandonedCartFreeShipping,
        tagCustomerSuscriptorExcluyenFreeShipping: tagCustomerSuscriptorExcluyenFreeShipping
    };
    submit({ discount: JSON.stringify(discount) }, { method: "post" });
  };  

  const redirect = Redirect.create(app);

  useEffect(() => {
    
    if (actionData?.errors.length === 0) {
      redirect.dispatch(Redirect.Action.ADMIN_SECTION, {
        name: Redirect.ResourceType.Discount,
      });
    }
  }, [actionData]);

  const handleChangeShippingFree = useCallback((data) => {
    setCheckedShippingFree(data)
  }); 

  const handleChangeShippingFreeForTag = useCallback((data) => {
    setCheckedShippingForTagFree(data)
  }); 
  
  const handleChangeCantProducts = useCallback((data) => {
    setCantProducts(data)
  })

  const handleChangeShippingFreeForCantProduct = useCallback((data) => {
    setCheckedShippingForCantProductFree(data)
  });

  const handleChangeStatusMicrotarifario = useCallback((data) => {
    setCheckedStatusMicrotarifario(data)
  });

  const handleChangeClientAbandonedCartShipping = useCallback((data) => {
    setClientAbandonedCartShipping(data)
  });

  const handleStatusForSuscription = useCallback((data) => {
    setStatusForSuscription(data)
  });

  const handleTagsProductFreeShipping = useCallback((data) => {
    let dataArray = data;
    dataArray += ","+tagExcluyenFreeShipping; 
    setTagProductFreeShipping(data);
    setArrayTags(dataArray);
  });

  const handleTagsExcluyenFreeShipping = useCallback((data) => {
    let dataArray = tagProductFreeShipping;
    dataArray += ","+data; 
    setTagExcluyenFreeShipping(data);
    setArrayTags(dataArray);
  });

  const handleCustomerAbandonedCartFreeShipping = useCallback((data) => {
    let dataArray = data;
    dataArray += ","+tagCustomerSuscriptorExcluyenFreeShipping; 
    setTagCustomerAbandonedCartFreeShipping(data);
    setArrayCustomerTags(dataArray)
  });

  const handleCustomerSuscriptorFreeShipping = useCallback((data) => {
    let dataArray = tagCustomerAbandonedCartFreeShipping;
    dataArray += ","+data; 
    setTagCustomerSuscriptorFreeShipping(data);
    setArrayCustomerTags(dataArray)
  })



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
    {label: 'Vueltap med', value: 'Vueltap med'},
    {label: 'Nirex', value: 'Nirex'},
    {label: 'Urbano cod', value: 'Urbano cod'},
    {label: 'Urbano mp', value: 'Urbano mp'},
    {label: 'Estandar', value: 'estandar'},
    {label: 'Nextday', value: 'nextday'},
    {label: 'Sameday', value: 'sameday'},
    {label: 'Caja Impacto', value: 'Caja Impacto'},
    {label: 'Coordinadora', value:'Coordinadora'}
  ];

  return (
    // Render a discount form using Polaris components and the discount app components
    <Page
      title="Crear un envio gratis"
      backAction={{
        content: "Discounts",
        onAction: () => onBreadcrumbAction(redirect, true),
      }}
      primaryAction={{
        content: "Save",
        onAction: handleSubmit,
        loading: isLoading,
      }}
    >
      <Layout>
        {errorBanner}
        <Layout.Section>
          <Form method="post">
            <BlockStack align="space-around" gap="2">
              <MethodCard
                title="Envio Gratis"
                discountMethod={{
                  value: discountMethod,
                  onChange: setDiscountMethod,
                }}
                discountMethodHidden={true}
                discountTitle={{
                  value: discountTitle,
                  onChange: setDiscountTitle,
                }}
              />
              { /* Collect data for the configuration metafield. */ }
              <Card>
                <BlockStack gap="3">
                    <Text variant="headingMd" as="h2">
                      Costos Transportadoras
                    </Text>
                    <Grid>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                        <TextField
                          name="dataRates"
                          label="json con data de transportadoras"
                          autoComplete="on"
                          value={dataRates}
                          onChange={setDataRates}
                        />
                      </Grid.Cell>
                    </Grid>  
                    <Text variant="headingMd" as="h2">
                      Transportadoras en las que aplica el envio gratis
                    </Text>
                    <Grid>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 3, lg: 3, xl: 3}}>
                        <Select
                          name="codeRate1FreeShippingApply"
                          label="Code Tarifa 1"
                          options={options}
                          value={codeRate1FreeShippingApply}
                          onChange={setCodeRate1FreeShippingApply}
                          disabled={isLoading}
                          requiredIndicator
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 3, lg: 3, xl: 3}}>
                        <Select
                          name="codeRate2FreeShippingApply"
                          label="Code Tarifa 2"
                          options={options}
                          value={codeRate2FreeShippingApply}
                          onChange={setCodeRate2FreeShippingApply}
                          disabled={isLoading}
                          requiredIndicator
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 3, lg: 3, xl: 3}}>
                        <Select
                          name="codeRate3FreeShippingApply"
                          label="Code Tarifa 3"
                          options={options}
                          value={codeRate3FreeShippingApply}
                          onChange={setCodeRate3FreeShippingApply}
                          disabled={isLoading}
                          requiredIndicator
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 3, lg: 3, xl: 3}}>
                        <Select
                          name="codeRate4FreeShippingApply"
                          label="Code Tarifa 4"
                          options={options}
                          value={codeRate4FreeShippingApply}
                          onChange={setCodeRate4FreeShippingApply}
                          disabled={isLoading}
                          requiredIndicator
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 3, lg: 3, xl: 3}}>
                        <Select
                          name="codeRate5FreeShippingApply"
                          label="Code Tarifa 5"
                          options={options}
                          value={codeRate5FreeShippingApply}
                          onChange={setCodeRate5FreeShippingApply}
                          disabled={isLoading}
                          requiredIndicator
                        />
                      </Grid.Cell>
                    </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="3">
                    <Text variant="headingMd" as="h2">
                      Envio Gratis por Total Carrito
                    </Text>
                    <Grid>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                        <Checkbox
                          label="Envio Gratis por valor de compra"
                          checked={checkedShippingFree}
                          onChange={handleChangeShippingFree}
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 3, md: 3, lg: 6, xl: 6}}>
                        <TextField
                          value={totalBuy}
                          onChange={setTotalBuy}
                          label="Minimo total compra"
                          autoComplete="on"
                        />
                      </Grid.Cell>  
                    </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="3">
                    <Text variant="headingMd" as="h2">
                      Envio Gratis por Tag producto
                    </Text>
                    <Grid>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                        <Checkbox
                          label="Envio Gratis por tag producto"
                          checked={checkedShippingForTagFree}
                          onChange={handleChangeShippingFreeForTag}
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 3, md: 3, lg: 6, xl: 6}}>
                        <TextField
                          label="Tags"
                          type="text"
                          value={tagProductFreeShipping}
                          onChange={handleTagsProductFreeShipping}
                        />
                      </Grid.Cell>  
                    </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="3">
                    <Text variant="headingMd" as="h2">
                      Envio Gratis por Cant productos
                    </Text>
                    <Grid>
                      <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                        <Checkbox
                          label="Envio Gratis por cant producto"
                          checked={checkedShippingForCantProductFree}
                          onChange={handleChangeShippingFreeForCantProduct}
                        />
                      </Grid.Cell>
                      <Grid.Cell columnSpan={{xs: 12, sm: 3, md: 3, lg: 6, xl: 6}}>
                        <TextField
                          label="Cantidad de productos en el carrito"
                          type="number"
                          value={cantProducts}
                          onChange={handleChangeCantProducts}
                        />
                      </Grid.Cell>
                    </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                      Envio Gratis a cliente con tag de carrito abandonado
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 6, lg: 6, xl: 6}}>
                      <Checkbox
                          label="Envio Gratis a cliente con tag de carrito abandonado"
                          checked={checkedClientAbandonedCartShipping}
                          onChange={handleChangeClientAbandonedCartShipping}
                        />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 6, md: 6, lg: 6, xl: 6}}>
                        <TextField
                          labelHidden
                          label="Tags"
                          type="text"
                          placeholder="Tags"
                          value={tagCustomerAbandonedCartFreeShipping}
                          onChange={handleCustomerAbandonedCartFreeShipping}
                        />
                    </Grid.Cell>  
                  </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="300">
                  <Text variant="headingMd" as="h2">
                    % de descuento por suscripción
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                      <Checkbox
                        label="% de descuento por suscripción"
                        checked={checkedStatusForSuscription}
                        onChange={handleStatusForSuscription}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Tags que se excluyen"
                        labelHidden
                        type='text'
                        autoComplete="on"
                        placeholder='Tags que se excluyen'
                        value={tagExcluyenFreeShipping}
                        onChange={handleTagsExcluyenFreeShipping}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Tags suscriptor"
                        labelHidden
                        type='text'
                        autoComplete="on"
                        placeholder='Tags suscriptor'
                        value={tagCustomerSuscriptorExcluyenFreeShipping}
                        onChange={handleCustomerSuscriptorFreeShipping}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Mensaje de descuento"
                        labelHidden
                        type='text'
                        autoComplete="on"
                        placeholder='Mensaje de descuento'
                        value={messageSuscriptor}
                        onChange={setMessageSuscriptor}
                      />
                    </Grid.Cell>
                  </Grid>  
                </BlockStack>
              </Card> 
              <Card>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    Microtarifario
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <TextField
                        label="Mensaje de microtarifario"
                        type="text"
                        value={messageMicrotarifario}
                        onChange={setMessageMicrotarifario}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Configuración Microtarifario"
                        checked={checkedStatusMicrotarifario}
                        onChange={handleChangeStatusMicrotarifario}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <Select
                        name="codeRate1"
                        label="Code Tarifa 1"
                        options={options}
                        value={codeRate1}
                        onChange={setCodeRate1}
                        disabled={isLoading}
                        requiredIndicator
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>  
                      <Select
                        name="codeRate2"
                        label="Code Tarifa 2"
                        options={options}
                        value={codeRate2}
                        onChange={setCodeRate2}
                        disabled={isLoading}
                        requiredIndicator
                      />
                    </Grid.Cell>  
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>  
                      <Select
                        name="codeRate3"
                        label="Code Tarifa 3"
                        options={options}
                        value={codeRate3}
                        onChange={setCodeRate3}
                        disabled={isLoading}
                        requiredIndicator
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack> 
              </Card>
              {/*discountMethod.value === DiscountMethod.Code && (
                <UsageLimitsCard
                  totalUsageLimit={usageLimit}
                  oncePerCustomer={appliesOncePerCustomer}
                />
              )*/}
              <CombinationCard
                combinableDiscountTypes={{
                  value: combinesWith,
                  onChange: setCombinesWith,
                }}
                discountClass={DiscountClass.Shipping}
                discountDescriptor={"Discount"}
              />
              <ActiveDatesCard
                startDate={{
                  value: startTime,
                  onChange: setStartTime,
                }}
                endDate={{
                  value: endTime,
                  onChange: setEndTime,
                }}
                timezoneAbbreviation="EST"
              />
            </BlockStack>
          </Form>
        </Layout.Section>
        <Layout.Section>
          <PageActions
            primaryAction={{
              content: "Save discount",
              onAction: handleSubmit,
              loading: isLoading,
            }}
            secondaryActions={[
              {
                content: "Discard",
                onAction: () => onBreadcrumbAction(redirect, true),
              },
            ]}
          />
        </Layout.Section>
      </Layout>
    </Page>
  );
}