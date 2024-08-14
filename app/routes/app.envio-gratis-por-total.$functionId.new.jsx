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
} from "@remix-run/react";
import {
  ActiveDatesCard,
  CombinationCard,
  DiscountClass,
  DiscountMethod,
  MethodCard,
  RequirementType,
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
  Select
} from "@shopify/polaris";

import shopify from "../shopify.server";

// This is a server-side action that is invoked when the form is submitted.
// It makes an admin GraphQL request to create a discount.
export const action = async ({ params, request }) => {
  const { functionId } = params;
  const { admin } = await shopify.authenticate.admin(request);
  const formData = await request.formData();
  const {
    title,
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
              namespace: "$app:checkout-hoff-discounts",
              key: "function-configuration",
              type: "json",
              value: JSON.stringify({
                totalBuy: configuration.totalBuy,
                percentage: configuration.percentage,
                codeRate1FreeShippingApply: configuration?.codeRate1FreeShippingApply ?? "",
                codeRate2FreeShippingApply: configuration?.codeRate2FreeShippingApply ?? "",
                codeRate3FreeShippingApply: configuration?.codeRate3FreeShippingApply ?? "",
                codeRate4FreeShippingApply: configuration?.codeRate4FreeShippingApply ?? "",
                codeRate5FreeShippingApply: configuration?.codeRate5FreeShippingApply ?? "",
                statusFreeShipping: configuration.statusFreeShipping,
                selectedTags: configuration.selectedTags,
                selectedTagsCustomer: configuration.selectedTagsCustomer,
                statusFreeForTagShipping: configuration.statusFreeForTagShipping,
                statusMicrotarifario: configuration?.statusMicrotarifario ?? "",
                codeRate1: configuration?.codeRate1 ?? "",
                codeRate2: configuration?.codeRate2 ?? "",
                codeRate3: configuration?.codeRate3 ?? "",
                cantProducts: configuration.cantProducts,
                statusFreeForCantProductShipping: configuration.statusFreeForCantProductShipping,
                messageMicrotarifario: configuration.messageMicrotarifario ?? "",
                dataRates: configuration.dataRates ?? "",
                checkedStatusFirstOrder: configuration.checkedStatusFirstOrder ?? "",
                statusClientAbandonedCartShipping: configuration.statusClientAbandonedCartShipping ?? "",
                statusForSuscription: configuration.statusForSuscription ?? "",
                messageSuscriptor: configuration.messageSuscriptor ?? "",
                tagProductFreeShipping: configuration?.tagProductFreeShipping ?? "",
                tagExcluyenFreeShipping: configuration?.tagExcluyenFreeShipping ?? "",
                tagCustomerAbandonedCartFreeShipping: configuration?.tagCustomerAbandonedCartFreeShipping ?? "",
                tagCustomerSuscriptorExcluyenFreeShipping: configuration?.tagCustomerSuscriptorExcluyenFreeShipping ?? ""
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
};

// This is the React component for the page.
export default function EnvioGratis() {
  const submitForm = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const app = useAppBridge();
  const todaysDate = useMemo(() => new Date(), []);

  const isLoading = navigation.state === "submitting";
  const submitErrors = actionData?.errors || [];
  const redirect = Redirect.create(app);
  const [codeRate1FreeShippingApply, setCodeRate1FreeShippingApply] = useState("");
  const [codeRate2FreeShippingApply, setCodeRate2FreeShippingApply] = useState("");
  const [codeRate3FreeShippingApply, setCodeRate3FreeShippingApply] = useState("");
  const [codeRate4FreeShippingApply, setCodeRate4FreeShippingApply] = useState("");
  const [codeRate5FreeShippingApply, setCodeRate5FreeShippingApply] = useState("");
  const [checkedShippingFree, setCheckedShippingFree] = useState(false);
  const [checkedShippingForTagFree, setCheckedShippingForTagFree] = useState(false);
  const [arrayTags, setArrayTags] = useState("");
  const [arrayCustomerTags, setArrayCustomerTags] = useState("");
  const [cantProducts, setCantProducts] = useState(0);
  const [checkedShippingForCantProductFree, setCheckedShippingForCantProductFree] = useState(0);
  const [checkedStatusMicrotarifario, setCheckedStatusMicrotarifario] = useState(false); 
  const [codeRate1, setCodeRate1] = useState("");
  const [codeRate2, setCodeRate2] = useState("");
  const [codeRate3, setCodeRate3] = useState("");
  const [dataRates, setDataRates] = useState("");
  const [messageMicrotarifario, setMessageMicrotarifario] = useState("");
  const [checkedStatusFirstOrder, setCheckedStatusFirstOrder] = useState(false); 
  const [checkedClientAbandonedCartShipping, setClientAbandonedCartShipping] = useState(false); 
  const [tagProductFreeShipping, setTagProductFreeShipping] = useState("");
  const [tagExcluyenFreeShipping, setTagExcluyenFreeShipping] = useState("");
  const [tagCustomerAbandonedCartFreeShipping, setTagCustomerAbandonedCartFreeShipping] = useState("");
  const [tagCustomerSuscriptorExcluyenFreeShipping, setTagCustomerSuscriptorFreeShipping] = useState("");
  const [checkedStatusForSuscription, setStatusForSuscription] = useState(false);
  const [messageSuscriptor, setMessageSuscriptor] = useState("");
  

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
      configuration
    },
    submit,
  } = useForm({
    fields: {
      discountTitle: useField(""),
      discountMethod: useField(DiscountMethod.Automatic),
      combinesWith: useField({
        orderDiscounts: false,
        productDiscounts: false,
        shippingDiscounts: false,
      }),
      startDate: useField(todaysDate),
      endDate: useField(null),
      configuration: {
        totalBuy: useField('0'),
        percentage: useField('0'),
        codeRate1FreeShippingApply: useField(null),
        codeRate2FreeShippingApply: useField(null),
        codeRate3FreeShippingApply: useField(null),
        codeRate4FreeShippingApply: useField(null),
        codeRate5FreeShippingApply: useField(null),
        statusFreeShipping: useField(false),
        selectedTags: useField([]),
        selectedTagsCustomer: useField([]),
        statusFreeForTagShipping: useField(false),
        cantProducts: useField('0'),
        statusFreeForCantProductShipping: useField(false),
        statusMicrotarifario: useField(false),
        codeRate1: useField(null),
        codeRate2: useField(null),
        codeRate3: useField(null),
        messageMicrotarifario: useField(null),
        dataRates: useField(null),
        checkedStatusFirstOrder: useField(null),
        tagProductFreeShipping: useField(null),
        tagExcluyenFreeShipping: useField(null),
        tagCustomerAbandonedCartFreeShipping: useField(null),
        tagCustomerSuscriptorExcluyenFreeShipping: useField(null)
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
            totalBuy: parseFloat(form.configuration.totalBuy),
            percentage: parseFloat(100),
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
            messageMicrotarifario: messageMicrotarifario,
            codeRate1FreeShippingApply: codeRate1FreeShippingApply,
            codeRate2FreeShippingApply: codeRate2FreeShippingApply,
            codeRate3FreeShippingApply: codeRate3FreeShippingApply,
            codeRate4FreeShippingApply: codeRate4FreeShippingApply,
            codeRate5FreeShippingApply: codeRate5FreeShippingApply,
            dataRates: dataRates,
            checkedStatusFirstOrder: checkedStatusFirstOrder,
            statusClientAbandonedCartShipping: checkedClientAbandonedCartShipping,
            statusClientAbandonedCartShipping: checkedClientAbandonedCartShipping,
            statusForSuscription: checkedStatusForSuscription,
            messageSuscriptor: messageSuscriptor,
            tagProductFreeShipping: tagProductFreeShipping,
            tagExcluyenFreeShipping: tagExcluyenFreeShipping,
            tagCustomerAbandonedCartFreeShipping: tagCustomerAbandonedCartFreeShipping,
            tagCustomerSuscriptorExcluyenFreeShipping: tagCustomerSuscriptorExcluyenFreeShipping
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

  const handleChangeShippingFree = useCallback((data) => {
    setCheckedShippingFree(data)
  });  

  const handleChangeShippingFreeForTag = useCallback((data) => {
    setCheckedShippingForTagFree(data)
  }); 
  
  const handleChangeShippingFreeForCantProduct = useCallback((data) => {
    setCheckedShippingForCantProductFree(data)
  });

  const handleChangeCantProducts = useCallback((data) => {
    setCantProducts(data)
  })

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
                title="Envio Gratis"
                discountTitle={discountTitle}
                discountMethodHidden={true}
                discountMethod={discountMethod}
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
                          label="Minimo total compra"
                          autoComplete="on"
                          {...configuration.totalBuy}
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
                    Envio Gratis por suscripción
                  </Text>
                  <Grid>
                    <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                      <Checkbox
                        label="Envio Gratis por suscripción"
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
              <CombinationCard
                combinableDiscountTypes={combinesWith}
                discountClass={DiscountClass.Shipping}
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
              content: "Guardar",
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
