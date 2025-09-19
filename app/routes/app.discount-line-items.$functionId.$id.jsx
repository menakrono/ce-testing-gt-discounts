import { useEffect, useMemo, useState, useCallback } from "react";
import { json } from "@remix-run/node";
import { useForm, useField } from "@shopify/react-form";
import { useAppBridge } from "@shopify/app-bridge-react";
import { Redirect } from "@shopify/app-bridge/actions";
import {
  Form,
  useActionData,
  useNavigation,
  useSubmit,
  useLoaderData
} from "@remix-run/react";
import {
  ActiveDatesCard,
  CombinationCard,
  DiscountClass,
  DiscountMethod,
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
  Checkbox,
  Grid,
  Box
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
        quantity: "0",
        percentage: "0",
        messageSaleCantProduct: "",
        statusSaleCantProduct: false,
        statusSaleProductTag: false,
        percentageProductTag: "0",
        selectedProductTags: [],
        messageSaleProductTag: "",
        statusSaleProductExcludeTag: false,
        percentageProductExcludeTag: "0",
        messageSaleProductExcludeTag: "",
        statusSaleCashbackTag: false,
        percentageCashbackTag: "0",
        messageSaleCashbackTag: "",

        statusSpecificProductForOther: false,
        percentageSpecificProductForOther: "0",
        cantSpecificProductForOther: 0,
        cantSpecificProductForOtherY: 0,
        messageSpecificProductForOther: "", 
        productDiscountForTag: "",
        productDiscountForExcludeTag: "",
        productDiscountForTagCashback: "",
        productDiscountBuyXGetY: "",
        productDiscountBuyXGetYExclude: "",
        statusDiscountBuyXGetYByLineItems: false,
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
  console.log("Loader response:", JSON.stringify(responseJson, null, 2));
  
  const metafield =
    responseJson.data.discountNode?.metafield?.value &&
    JSON.parse(responseJson.data.discountNode.metafield.value);

  console.log("Parsed metafield:", metafield);

  // let tags = metafield?.selectedProductTags ?? "";
  // let textTags = "";

  // for(let i = 0; i < tags.length; i++){
  //   if(tags.length == 1){
  //     textTags += tags[i];
  //   }else{
  //     textTags += tags[i] + ", ";
  //   }
    
  // }

  return json({
    metafieldID: responseJson.data.discountNode?.metafield?.id,
    quantity: metafield?.quantity ?? "",
    percentage: metafield?.percentage ?? "",
    statusSaleCantProduct: metafield?.statusSaleCantProduct ?? "",
    messageSaleCantProduct: metafield?.messageSaleCantProduct ?? "",
    statusSaleProductTag: metafield?.statusSaleProductTag ?? "",
    percentageProductTag: metafield?.percentageProductTag ?? "",
    // selectedProductTags: textTags,
    selectedProductTags: metafield?.selectedProductTags ?? "",
    messageSaleProductTag: metafield?.messageSaleProductTag ?? "",
    statusSaleProductExcludeTag: metafield?.statusSaleProductExcludeTag ?? "",
    percentageProductExcludeTag: metafield?.percentageProductExcludeTag ?? "",
    messageSaleProductExcludeTag: metafield?.messageSaleProductExcludeTag ?? "",
    statusSaleCashbackTag: metafield?.statusSaleCashbackTag ?? "",
    percentageCashbackTag: metafield?.percentageCashbackTag ?? "",
    messageSaleCashbackTag: metafield?.messageSaleCashbackTag ?? "",

    statusSpecificProductForOther: metafield?.statusSpecificProductForOther ?? "",
    percentageSpecificProductForOther: metafield?.percentageSpecificProductForOther ?? "",
    cantSpecificProductForOther: metafield?.cantSpecificProductForOther ?? "",
    cantSpecificProductForOtherY: metafield?.cantSpecificProductForOtherY ?? "",
    messageSpecificProductForOther: metafield?.messageSpecificProductForOther ?? "",
    productDiscountForTag: metafield?.productDiscountForTag ?? "",
    productDiscountForExcludeTag: metafield?.productDiscountForExcludeTag ?? "",
    productDiscountForTagCashback: metafield?.productDiscountForTagCashback ?? "",
    productDiscountBuyXGetY: metafield?.productDiscountBuyXGetY ?? "",
    productDiscountBuyXGetYExclude: metafield?.productDiscountBuyXGetYExclude ?? "",
    statusDiscountBuyXGetYByLineItems: metafield?.statusDiscountBuyXGetYByLineItems ?? "",
    discountTitle: responseJson.data.discountNode?.discount?.title,
    combinesWith: {
      orderDiscounts: responseJson.data.discountNode?.discount?.combinesWith.orderDiscounts,
      productDiscounts: responseJson.data.discountNode?.discount?.combinesWith.productDiscounts,
      shippingDiscounts: responseJson.data.discountNode?.discount?.combinesWith.shippingDiscounts
    },
    startDate: responseJson.data.discountNode?.discount?.startsAt,
    endDate: responseJson.data.discountNode?.discount?.endsAt,
    discountCode: responseJson.data.discountNode?.discount?.discountCode,
    discountMethod: responseJson.data.discountNode?.discount?.discountMethod
  });
  
};

// This is a server-side action that is invoked when the form is submitted.
// It makes an admin GraphQL request to create a discount.
export const action = async ({ params, request }) => {
  const { functionId, id  } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const {
    title,
    method,
    combinesWith,
    startsAt,
    endsAt,
    configuration,
  } = JSON.parse(formData.get("discount"));

  const baseDiscount = {
    functionId,
    title,
    combinesWith,
    startsAt: new Date(startsAt),
    endsAt: endsAt && new Date(endsAt),
  };

  if (id === "new") {
    const response = await admin.graphql(
      `#graphql
          mutation CreateAutomaticDiscount($discount: DiscountAutomaticAppInput!) {
            discountCreate: discountAutomaticAppCreate(automaticAppDiscount: $discount) {
              automaticAppDiscount {
                discountId
              }
              userErrors {
                code
                message
                field
              }
            }
          }`,
      {
        variables: {
          discount: {
            ...baseDiscount,
            metafields: [
              {
                namespace: "$app:checkout-hoff-discounts",
                key: "function-configuration",
                type: "json",
                value: JSON.stringify({
                  quantity: configuration.quantity,
                  percentage: configuration.percentage,
                  statusSaleCantProduct: configuration.statusSaleCantProduct,
                  messageSaleCantProduct: configuration.messageSaleCantProduct,
                  statusSaleProductTag: configuration.statusSaleProductTag,
                  percentageProductTag: configuration.percentageProductTag,
                  // selectedProductTags: configuration.selectedProductTags.trim().split(","),
                  selectedProductTags: configuration.selectedProductTags,
                  messageSaleProductTag: configuration.messageSaleProductTag,
                  statusSaleProductExcludeTag: configuration.statusSaleProductExcludeTag,
                  percentageProductExcludeTag: configuration.percentageProductExcludeTag,
                  messageSaleProductExcludeTag: configuration.messageSaleProductExcludeTag,
                  statusSaleCashbackTag: configuration.statusSaleCashbackTag,
                  percentageCashbackTag: configuration.percentageCashbackTag,
                  messageSaleCashbackTag: configuration.messageSaleCashbackTag,

                  statusSpecificProductForOther: configuration.statusSpecificProductForOther,
                  percentageSpecificProductForOther: configuration.percentageSpecificProductForOther,
                  cantSpecificProductForOther: configuration.cantSpecificProductForOther,
                  cantSpecificProductForOtherY: configuration.cantSpecificProductForOtherY,
                  messageSpecificProductForOther: configuration.messageSpecificProductForOther,
                  productDiscountForTag: configuration.productDiscountForTag,
                  productDiscountForExcludeTag: configuration.productDiscountForExcludeTag,
                  productDiscountForTagCashback: configuration.productDiscountForTagCashback,
                  productDiscountBuyXGetY: configuration.productDiscountBuyXGetY,
                  productDiscountBuyXGetYExclude: configuration.productDiscountBuyXGetYExclude,
                  statusDiscountBuyXGetYByLineItems: configuration.statusDiscountBuyXGetYByLineItems,
                  
                }),
              },
            ],
          },
        },
      }
    );
  
    const responseJson = await response.json();
    console.log("Create response:", JSON.stringify(responseJson, null, 2));
    const errors = responseJson.data.discountCreate?.userErrors;
    return json({ errors });
  }else{
    console.log("Updating discount with metafieldID:", configuration.metafieldID);
    
    const discountCustomizationInput = {
      ...baseDiscount,
      metafields: [
        {
          id: configuration.metafieldID,
          type: "json",
          value: JSON.stringify({
            quantity: configuration.quantity,
            percentage: configuration.percentage,
            statusSaleCantProduct: configuration.statusSaleCantProduct,
            messageSaleCantProduct: configuration.messageSaleCantProduct,
            statusSaleProductTag: configuration.statusSaleProductTag,
            percentageProductTag: configuration.percentageProductTag,
            selectedProductTags: configuration.selectedProductTags,
            // selectedProductTags: configuration.selectedProductTags.trim().split(","),
            messageSaleProductTag: configuration.messageSaleProductTag,
            statusSaleProductExcludeTag: configuration.statusSaleProductExcludeTag,
            percentageProductExcludeTag: configuration.percentageProductExcludeTag,
            messageSaleProductExcludeTag: configuration.messageSaleProductExcludeTag,
            statusSaleCashbackTag: configuration.statusSaleCashbackTag,
            percentageCashbackTag: configuration.percentageCashbackTag,
            messageSaleCashbackTag: configuration.messageSaleCashbackTag,

            statusSpecificProductForOther: configuration.statusSpecificProductForOther,
            percentageSpecificProductForOther: configuration.percentageSpecificProductForOther,
            cantSpecificProductForOther: configuration.cantSpecificProductForOther,
            cantSpecificProductForOtherY: configuration.cantSpecificProductForOtherY,
            messageSpecificProductForOther: configuration.messageSpecificProductForOther,
            productDiscountForTag: configuration.productDiscountForTag,
            productDiscountForExcludeTag: configuration.productDiscountForExcludeTag,
            productDiscountForTagCashback: configuration.productDiscountForTagCashback,
            productDiscountBuyXGetY: configuration.productDiscountBuyXGetY,
            productDiscountBuyXGetYExclude: configuration.productDiscountBuyXGetYExclude,
            statusDiscountBuyXGetYByLineItems: configuration.statusDiscountBuyXGetYByLineItems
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
    console.log("Update response:", JSON.stringify(responseJson, null, 2));
    const errors = responseJson.data.discountUpdate?.userErrors;
    return json({ errors });
  }

  
};

// This is the React component for the page.
export default function PromosLineItems() {
  const submitForm = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();
  const app = useAppBridge();
  const todaysDate = useMemo(() => new Date(), []);

  const [checkedSaleProductCant, setCheckedSaleProductCant] = useState(loaderData.statusSaleCantProduct);
  const [checkedSaleProductTag, setCheckedSaleProductTag] = useState(loaderData.statusSaleProductTag);
  const [checkedSaleProductExcludeTag, setCheckedSaleProductExcludeTag] = useState(loaderData.statusSaleProductExcludeTag);
  const [checkedSaleCashbackTag, setCheckedSaleCashbackTag] = useState(loaderData.statusSaleCashbackTag);
  const [checkedSpecificProductForOther, setSpecificProductForOther] = useState(loaderData?.statusSpecificProductForOther);

  const [productDiscountForTag, setProductDiscountForTag] = useState(loaderData?.productDiscountForTag);
  const [productDiscountForExcludeTag, setProductDiscountForExcludeTag] = useState(loaderData?.productDiscountForExcludeTag);
  const [productDiscountForTagCashback, setProductDiscountForTagCashback] = useState(loaderData?.productDiscountForTagCashback);
  const [productDiscountBuyXGetY, setProductDiscountBuyXGetY] = useState(loaderData?.productDiscountBuyXGetY);
  const [productDiscountBuyXGetYExclude, setProductDiscountBuyXGetYExclude] = useState(loaderData?.productDiscountBuyXGetYExclude);
  const [checkedDiscountBuyXGetYByLineItems, setCheckedDiscountBuyXGetYByLineItems] = useState(loaderData?.statusDiscountBuyXGetYByLineItems);

  const [arrayTags, setArrayTags] = useState(loaderData?.selectedTags?.toString());

  const isLoading = navigation.state === "submitting";
  const submitErrors = actionData?.errors || [];
  const redirect = Redirect.create(app);

  useEffect(() => {

    let tags = "";

    if (actionData?.errors.length === 0) {
      redirect.dispatch(Redirect.Action.ADMIN_SECTION, {
        name: Redirect.ResourceType.Discount,
      });
    }

   if(productDiscountForTag!= undefined && productDiscountForTag != null && productDiscountForTag != ""){
      tags += productDiscountForTag;  
    }

    if(productDiscountForExcludeTag != undefined && productDiscountForExcludeTag != null && productDiscountForExcludeTag != ""){
      console.log("ingresa a excluye");
      tags += productDiscountForExcludeTag;  
      console.log(tags);
    }

    if(productDiscountForTagCashback != undefined && productDiscountForTagCashback != null && productDiscountForTagCashback != ""){
      tags += productDiscountForTagCashback;  
    }

    if(productDiscountBuyXGetY != undefined && productDiscountBuyXGetY != null && productDiscountBuyXGetY != ""){
      tags += productDiscountBuyXGetY;  
    }

    if(productDiscountBuyXGetYExclude != undefined && productDiscountBuyXGetYExclude != null && productDiscountBuyXGetYExclude != ""){
      tags += productDiscountBuyXGetYExclude;  
    }

    setArrayTags(tags);
  }, [actionData]);

  const {
    fields: {
      discountTitle,
      discountMethod,
      combinesWith,
      startDate,
      endDate,
      configuration,
    },
    submit,
  } = useForm({
    fields: {
      discountTitle: useField(loaderData.discountTitle?loaderData.discountTitle:""),
      discountMethod: useField(DiscountMethod.Automatic),
      combinesWith: useField({
        orderDiscounts: loaderData.combinesWith.orderDiscounts?loaderData.combinesWith.orderDiscounts:false,
        productDiscounts: loaderData.combinesWith.productDiscounts?loaderData.combinesWith.productDiscounts:false,
        shippingDiscounts: loaderData.combinesWith.shippingDiscounts?loaderData.combinesWith.shippingDiscounts:false,
      }),
      startDate: useField(loaderData.startDate?loaderData.startDate:todaysDate),
      endDate: useField(loaderData.endDate?loaderData.endDate:null),
      configuration: {
        metafieldID: useField(loaderData.metafieldID),
        quantity: useField(loaderData.quantity?loaderData.quantity:""),
        percentage: useField(loaderData.percentage?loaderData.percentage:""),
        statusSaleCantProduct: useField(loaderData.statusSaleCantProduct?loaderData.statusSaleCantProduct:false),
        messageSaleCantProduct: useField(loaderData.messageSaleCantProduct?loaderData.messageSaleCantProduct:""),
        statusSaleProductTag: useField(loaderData.statusSaleProductTag?loaderData.statusSaleProductTag:false),
        percentageProductTag: useField(loaderData.percentageProductTag?loaderData.percentageProductTag:""),
        selectedProductTags: useField(loaderData.selectedProductTags?loaderData.selectedProductTags:""),
        messageSaleProductTag: useField(loaderData.messageSaleProductTag?loaderData.messageSaleProductTag:""),
        statusSaleProductExcludeTag: useField(loaderData.statusSaleProductExcludeTag?loaderData.statusSaleProductExcludeTag:false),
        percentageProductExcludeTag: useField(loaderData.percentageProductExcludeTag?loaderData.percentageProductExcludeTag:""),
        messageSaleProductExcludeTag: useField(loaderData.messageSaleProductExcludeTag?loaderData.messageSaleProductExcludeTag:""),
        statusSaleCashbackTag: useField(loaderData.statusSaleCashbackTag?loaderData.statusSaleCashbackTag:false),
        percentageCashbackTag: useField(loaderData.percentageCashbackTag?loaderData.percentageCashbackTag:""),
        messageSaleCashbackTag: useField(loaderData.messageSaleCashbackTag?loaderData.messageSaleCashbackTag:""),

        statusSpecificProductForOther: useField(loaderData.statusSpecificProductForOther?loaderData.statusSpecificProductForOther:false),
        cantSpecificProductForOther: useField(loaderData.cantSpecificProductForOther?loaderData.cantSpecificProductForOther:0),
        cantSpecificProductForOtherY: useField(loaderData.cantSpecificProductForOtherY?loaderData.cantSpecificProductForOtherY:0),
        percentageSpecificProductForOther: useField(loaderData.percentageSpecificProductForOther?loaderData.percentageSpecificProductForOther:0),
        messageSpecificProductForOther: useField(loaderData.messageSpecificProductForOther?loaderData.messageSpecificProductForOther:""),
        productDiscountForTag: useField(loaderData.productDiscountForTag?loaderData.productDiscountForTag:""),
        productDiscountForExcludeTag: useField(loaderData.productDiscountForExcludeTag?loaderData.productDiscountForExcludeTag:""),
        productDiscountForTagCashback: useField(loaderData.productDiscountForTagCashback?loaderData.productDiscountForTagCashback:""),
        productDiscountBuyXGetY: useField(loaderData.productDiscountBuyXGetY?loaderData.productDiscountBuyXGetY:""),
        productDiscountBuyXGetYExclude: useField(loaderData.productDiscountBuyXGetYExclude?loaderData.productDiscountBuyXGetYExclude:""),
        statusDiscountBuyXGetYByLineItems: useField(loaderData.statusDiscountBuyXGetYByLineItems?loaderData.statusDiscountBuyXGetYByLineItems:false),
      },
    },
    onSubmit: async (form) => {
      const discount = {
        title: form.discountTitle,
        method: form.discountMethod,
        combinesWith: form.combinesWith,
        startsAt: form.startDate,
        endsAt: form.endDate,
        configuration: {
          metafieldID: loaderData.metafieldID,
          quantity: parseInt(form.configuration.quantity),
          percentage: parseFloat(form.configuration.percentage),
          statusSaleCantProduct: checkedSaleProductCant,
          statusSaleProductTag: checkedSaleProductTag,
          messageSaleCantProduct: form.configuration.messageSaleCantProduct,
          percentageProductTag: parseFloat(form.configuration.percentageProductTag),
          // selectedProductTags: form.configuration.selectedProductTags,
          selectedProductTags: arrayTags?.split(","),
          messageSaleProductTag: form.configuration.messageSaleProductTag,
          statusSaleProductExcludeTag: checkedSaleProductExcludeTag,
          percentageProductExcludeTag: form.configuration.percentageProductExcludeTag,
          messageSaleProductExcludeTag: form.configuration.messageSaleProductExcludeTag,
          statusSaleCashbackTag: checkedSaleCashbackTag,
          percentageCashbackTag: form.configuration.percentageCashbackTag,
          messageSaleCashbackTag: form.configuration.messageSaleCashbackTag,


          statusSpecificProductForOther: checkedSpecificProductForOther,
          percentageSpecificProductForOther: form.configuration.percentageSpecificProductForOther,
          cantSpecificProductForOther: form.configuration.cantSpecificProductForOther,
          cantSpecificProductForOtherY: form.configuration.cantSpecificProductForOtherY,
          messageSpecificProductForOther: form.configuration.messageSpecificProductForOther,
          productDiscountForTag: productDiscountForTag,
          productDiscountForExcludeTag: productDiscountForExcludeTag,
          productDiscountForTagCashback: productDiscountForTagCashback,
          productDiscountBuyXGetY: productDiscountBuyXGetY,
          productDiscountBuyXGetYExclude: productDiscountBuyXGetYExclude,
          statusDiscountBuyXGetYByLineItems: checkedDiscountBuyXGetYByLineItems,
        },
      };

      submitForm({ discount: JSON.stringify(discount) }, { method: "post" });

      return { status: "success" };
    },
  });

  const errorBanner =
    submitErrors.length > 0 ? (
      <Layout.Section>
        <Banner status="critical">
          <p>There were some issues with your form submission:</p>
          <ul>
            {submitErrors.map(({ message, field }, index) => {
              return (
                <li key={`${message}${index}`}>
                  {field.join(".")} {message}
                </li>
              );
            })}
          </ul>
        </Banner>
      </Layout.Section>
    ) : null;

  const handleChangeSaleProductCant = useCallback((data) => {
    setCheckedSaleProductCant(data);
    setCheckedSaleProductExcludeTag(false);
    setCheckedSaleProductTag(false);
    setCheckedSaleCashbackTag(false);
    setSpecificProductForOther(false);
    setCheckedDiscountBuyXGetYByLineItems(false);
  }); 

  const handleChangeSaleProductTag = useCallback((data) => {
    setCheckedSaleProductTag(data);
    setCheckedSaleProductExcludeTag(false);
    setCheckedSaleProductCant(false);
    setCheckedSaleCashbackTag(false);
    setSpecificProductForOther(false);
    setCheckedDiscountBuyXGetYByLineItems(false);
  }); 

  const handleChangeSaleProductExcludeTag = useCallback((data) => {
    setCheckedSaleProductExcludeTag(data);
    setCheckedSaleProductTag(false);
    setCheckedSaleProductCant(false);
    setCheckedSaleCashbackTag(false);
    setSpecificProductForOther(false);
    setCheckedDiscountBuyXGetYByLineItems(false);
  });

  const handleChangeSaleCashbackTag = useCallback((data) => {
    setCheckedSaleCashbackTag(data);
    setCheckedSaleProductTag(false);
    setCheckedSaleProductCant(false);
    setCheckedSaleProductExcludeTag(false);
    setSpecificProductForOther(false);
    setCheckedDiscountBuyXGetYByLineItems(false);
  });

  const handleSpecificProductForOther = useCallback((data) => {
    setSpecificProductForOther(data);
    setCheckedSaleCashbackTag(false);
    setCheckedSaleProductTag(false);
    setCheckedSaleProductCant(false);
    setCheckedSaleProductExcludeTag(false);
    // setCheckedDiscountBuyXGetYByLineItems(false);
  });

  const handleDiscountBuyXGetYByLineItems = useCallback((data) => {
    // setSpecificProductForOther(false);
    setCheckedSaleCashbackTag(false);
    setCheckedSaleProductTag(false);
    setCheckedSaleProductCant(false);
    setCheckedSaleProductExcludeTag(false);
    setCheckedDiscountBuyXGetYByLineItems(data);
  });
    

  return (
    // Render a discount form using Polaris components and the discount app components
    <Page
      title="Create volume discount"
      backAction={{
        content: "Discounts",
        onAction: () => onBreadcrumbAction(redirect, true),
      }}
      primaryAction={{
        content: "Save",
        onAction: submit,
        loading: isLoading,
      }}
    >
      <Layout>
        {errorBanner}
        <Layout.Section>
          <Form method="post">
            <BlockStack align="space-around" gap="2">
              <MethodCard
                title="Descuento"
                discountTitle={discountTitle}
                discountMethodHidden={true}
                discountMethod={discountMethod}
              />
              { /* Collect data for the configuration metafield. */ }
              <Card>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    % de descuento por compra de 2 o más productos.
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Promo % de descuento por compra de 2 o mas productos"
                        checked={checkedSaleProductCant}
                        onChange={handleChangeSaleProductCant}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Cantidad de productos"
                        autoComplete="on"
                        {...configuration.quantity}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.percentage}
                        suffix="%"
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <TextField
                        label="Mensaje del porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.messageSaleCantProduct}
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="3">
                  <Grid >
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Text variant="headingMd" as="h2">
                        Promos con Tag
                      </Text>
                    </Grid.Cell>                 
                  </Grid>    
                </BlockStack>
                <Box minHeight="30px"></Box>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    % de descuento por tag
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Promo % de descuento por tag"
                        checked={checkedSaleProductTag}
                        onChange={handleChangeSaleProductTag}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                          label="Tags que aplican"
                          autoComplete="on"
                          value={productDiscountForTag}
                          onChange={setProductDiscountForTag}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.percentageProductTag}
                        suffix="%"
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Mensaje del porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.messageSaleProductTag}
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack>
                <Box minHeight="30px"></Box>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    % de descuento excluyendo un tag
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Promo % de descuento excluyendo producto con tag"
                        checked={checkedSaleProductExcludeTag}
                        onChange={handleChangeSaleProductExcludeTag}
                      />
                    </Grid.Cell>

                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                          label="Tags que excluyen"
                          autoComplete="on"
                          value={productDiscountForExcludeTag}
                          onChange={setProductDiscountForExcludeTag}
                      />
                    </Grid.Cell>

                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.percentageProductExcludeTag}
                        suffix="%"
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Mensaje del porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.messageSaleProductExcludeTag}
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack>
                <Box minHeight="30px"></Box>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    Cashback por tag de producto
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Promo Cashback por tag de producto"
                        checked={checkedSaleCashbackTag}
                        onChange={handleChangeSaleCashbackTag}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                          label="Tags que aplican"
                          autoComplete="on"
                          value={productDiscountForTagCashback}
                          onChange={setProductDiscountForTagCashback}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Cashback de descuento"
                        autoComplete="on"
                        {...configuration.percentageCashbackTag}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Mensaje del cashback de descuento"
                        autoComplete="on"
                        {...configuration.messageSaleCashbackTag}
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack>
                <Box minHeight="30px"></Box>
                <BlockStack gap="3">
                  <Text variant="headingMd" as="h2">
                    % de descuento en un producto especifico si compra N producto de tag especifico.
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="% de descuento en un producto especifico si compra N producto de tag especifico."
                        checked={checkedSpecificProductForOther}
                        onChange={handleSpecificProductForOther}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                          label="Tags que aplican"
                          autoComplete="on"
                          value={productDiscountBuyXGetY}
                          onChange={setProductDiscountBuyXGetY}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                          label="Tags que excluyen"
                          autoComplete="on"
                          value={productDiscountBuyXGetYExclude}
                          onChange={setProductDiscountBuyXGetYExclude}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Porcentaje de descuento"
                        autoComplete="on"
                        {...configuration.percentageSpecificProductForOther}
                      />
                    </Grid.Cell> 
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="Mensaje de la promo"
                        autoComplete="on"
                        {...configuration.messageSpecificProductForOther}
                      />
                    </Grid.Cell> 
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="cantidad de productos x"
                        autoComplete="on"
                        {...configuration.cantSpecificProductForOther}
                      />
                    </Grid.Cell>  
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <TextField
                        label="cantidad de productos y"
                        autoComplete="on"
                        {...configuration.cantSpecificProductForOtherY}
                      />
                    </Grid.Cell> 

                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 4, lg: 4, xl: 4}}>
                      <Checkbox
                        label="¿Por línea de Items?"
                        checked={checkedDiscountBuyXGetYByLineItems}
                        onChange={handleDiscountBuyXGetYByLineItems}
                      />
                    </Grid.Cell>
                  </Grid>
                </BlockStack>  
              </Card>
              <CombinationCard
                combinableDiscountTypes={combinesWith}
                discountClass={DiscountClass.Product}
                discountDescriptor={"Discount"}
              />
              <ActiveDatesCard
                startDate={startDate}
                endDate={endDate}
                timezoneAbbreviation="EST"
              />
            </BlockStack>
          </Form>
        </Layout.Section>
        <Layout.Section>
          <PageActions
            primaryAction={{
              content: "Save discount",
              onAction: submit,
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