import {useEffect, useMemo, useState, useCallback } from 'react';
import {json} from '@remix-run/node';
import {useForm, useField} from '@shopify/react-form';
import {useAppBridge} from '@shopify/app-bridge-react';
import {Redirect} from '@shopify/app-bridge/actions';
import {CurrencyCode} from '@shopify/react-i18n';
import {Form, useLoaderData, useActionData, useNavigation, useSubmit} from '@remix-run/react';
import {
  ActiveDatesCard,
  CombinationCard,
  DiscountClass,
  DiscountMethod,
  MethodCard,
  DiscountStatus,
  RequirementType,
  SummaryCard,
  UsageLimitsCard,
  onBreadcrumbAction,
} from '@shopify/discount-app-components';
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
  Checkbox 
} from '@shopify/polaris';

import shopify from '../shopify.server';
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
        statusForTotalOrder: false,
        messageForTotalOrder: "",
        minimumAmountForTotal: 0.0,
        percentageForTotal: 0.0,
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
          metafield(namespace: "$app:checkout-extensibility-chile", key: "discount-order") {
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

  let tags = metafield?.selectedProductTags ?? "";
  let textTags = "";

  for(let i = 0; i < tags.length; i++){
    if(tags.length == 1){
      textTags += tags[i];
    }else{
      textTags += tags[i] + ", ";
    }
    
  }

  return json({
    metafieldID: responseJson.data.discountNode?.metafield?.id,
    statusForTotalOrder: metafield?.statusForTotalOrder ?? "",
    messageForTotalOrder: metafield?.messageForTotalOrder ?? "",
    minimumAmountForTotal: metafield?.minimumAmountForTotal ?? "",
    percentageForTotal: metafield.percentageForTotal ?? "",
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
export const action = async ({params, request}) => {
  const {functionId, id} = params;
  const {admin} = await authenticate.admin(request);
  const formData = await request.formData();
  const {
    title,
    method,
    code,
    combinesWith,
    usageLimit,
    appliesOncePerCustomer,
    startsAt,
    endsAt,
    configuration,
  } = JSON.parse(formData.get('discount'));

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
                namespace: "$app:checkout-extensibility-chile",
                key: "discount-order",
                type: "json",
                value: JSON.stringify({
                  minimumAmountForTotal: configuration.minimumAmountForTotal,
                  percentageForTotal: configuration.percentageForTotal,
                  messageForTotalOrder: configuration.messageForTotalOrder,
                  statusForTotalOrder: configuration.statusForTotalOrder
                }),
              },
            ],
          },
        },
      }
    );

    const responseJson = await response.json();
    const errors = responseJson.data.discountCreate?.userErrors;
    return json({ errors });
  }else{
    const discountCustomizationInput = {
      ...baseDiscount,
      metafields: [
        {
          id: configuration.metafieldID,
          type: "json",
          value: JSON.stringify({
            minimumAmountForTotal: configuration.minimumAmountForTotal,
            percentageForTotal: configuration.percentageForTotal,
            messageForTotalOrder: configuration.messageForTotalOrder,
            statusForTotalOrder: configuration.statusForTotalOrder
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
  }
};

// This is the React component for the page.
export default function MinimumSubtotalNew() {
  const submitForm = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();
  const app = useAppBridge();
  const todaysDate = useMemo(() => new Date(), []);

  console.log(loaderData);
  const [checkedStatusForTotalOrder, setCheckedStatusForTotalOrder] = useState(loaderData.statusForTotalOrder);

  const isLoading = navigation.state === 'submitting';
  const submitErrors = actionData?.errors || [];
  const redirect = Redirect.create(app);

  useEffect(() => {
    if (actionData?.errors.length === 0) {
      redirect.dispatch(Redirect.Action.ADMIN_SECTION, {
        name: Redirect.ResourceType.Discount,
      });
    }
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
        percentageForTotal: useField(loaderData.percentageForTotal?loaderData.percentageForTotal:0.0),
        minimumAmountForTotal: useField(loaderData.minimumAmountForTotal?loaderData.minimumAmountForTotal:0.0),
        messageForTotalOrder: useField(loaderData.messageForTotalOrder?loaderData.messageForTotalOrder:""),
        statusForTotalOrder: useField(loaderData.statusForTotalOrder?loaderData.statusForTotalOrder:false)
      },
    },
    onSubmit: async form => {
      const discount = {
        title: form.discountTitle,
        method: form.discountMethod,
        combinesWith: form.combinesWith,
        startsAt: form.startDate,
        endsAt: form.endDate,
        configuration: {
          metafieldID: loaderData.metafieldID,
          percentageForTotal: parseInt(form.configuration.percentageForTotal),
          minimumAmountForTotal: parseFloat(form.configuration.minimumAmountForTotal),
          messageForTotalOrder: form.configuration.messageForTotalOrder,
          statusForTotalOrder: checkedStatusForTotalOrder
        },
      };

      submitForm({discount: JSON.stringify(discount)}, {method: 'post'});

      return {status: 'success'};
    },
  });

  const errorBanner =
    submitErrors.length > 0 ? (
      <Layout.Section>
        <Banner tone="critical">
          <p>There were some issues with your form submission:</p>
          <ul>
            {submitErrors.map(({message, field}, index) => {
              return (
                <li key={`${message}${index}`}>
                  {field.join('.')} {message}
                </li>
              );
            })}
          </ul>
        </Banner>
      </Layout.Section>
    ) : null;

  const handleChangeSaleProductCant = useCallback((data) => {  
    setCheckedStatusForTotalOrder(data);
  })

  return (
    // Render a discount form using Polaris components and the discount app components
    <Page
      title="Create minimumSubtotal discount"
      backAction={{
        content: 'Discounts',
        onAction: () => onBreadcrumbAction(redirect, true),
      }}
      primaryAction={{
        content: 'Save',
        onAction: submit,
        loading: isLoading,
      }}
    >
      <Layout>
        {errorBanner}
        <Layout.Section>
          <Form method="post">
            <BlockStack align="space-around" gap="200">
              <MethodCard
                title="Minimo por total compra"
                discountTitle={discountTitle}
                discountMethodHidden={true}
                discountMethod={discountMethod}
              />
              <Card>
                <BlockStack gap="300">
                  <Text variant="headingMd" as="h2">
                    % de descuento por total de compra
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <Checkbox
                        label="Promo % de descuento por total de compra"
                        checked={checkedStatusForTotalOrder}
                        onChange={handleChangeSaleProductCant}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="Minimo en Subtotal"
                        autoComplete="on"
                        {...configuration.minimumAmountForTotal}
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 6, lg: 6, xl: 6}}>
                      <TextField
                        label="% de descuento"
                        autoComplete="on"
                        {...configuration.percentageForTotal}
                        suffix="%"
                      />
                    </Grid.Cell>
                    <Grid.Cell columnSpan={{xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                      <TextField
                        label="Message de % de descuento"
                        autoComplete="on"
                        {...configuration.messageForTotalOrder}
                      />
                    </Grid.Cell>
                  </Grid>  
                </BlockStack>
              </Card>
              <CombinationCard
                combinableDiscountTypes={combinesWith}
                discountClass={DiscountClass.Order}
                discountDescriptor={'Discount'}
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
              content: 'Save discount',
              onAction: submit,
              loading: isLoading,
            }}
            secondaryActions={[
              {
                content: 'Discard',
                onAction: () => onBreadcrumbAction(redirect, true),
              },
            ]}
          />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
