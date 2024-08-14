// @ts-check

/**
 * @typedef {import("../generated/api").RunInput} RunInput
 * @typedef {import("../generated/api").FunctionRunResult} FunctionRunResult
 * @typedef {import("../generated/api").Target} Target
 * @typedef {import("../generated/api").CartDeliveryGroup} CartDeliveryGroup
 * @typedef {import("../generated/api").CartDeliveryOption} CartDeliveryOption
 * @typedef {import("../generated/api").ProductVariant} ProductVariant
 */

/**
 * @type {FunctionRunResult}
 */
const EMPTY_DISCOUNT = {
  discounts: [],
};

/**
 * @param {RunInput} input
 * @returns {FunctionRunResult}
 */
export function run(input) {
  // Define a type for your configuration, and parse it from the metafield
  /**
  * @type {{
  *   totalBuy: number
  *   percentage: number
  *   cantProducts: number
  *   statusFreeShipping: boolean
  *   statusFreeForTagShipping: boolean
  *   statusFreeForCantProductShipping: boolean
  *   statusMicrotarifario: boolean
  *   codeRate1: string
  *   codeRate2: string
  *   codeRate3: string
  *   messageMicrotarifario: string
  *   codeRate1FreeShippingApply: string
  *   codeRate2FreeShippingApply: string
  *   codeRate3FreeShippingApply: string
  *   codeRate4FreeShippingApply: string
  *   codeRate5FreeShippingApply: string
  *   dataRates: string
  *   statusClientAbandonedCartShipping: boolean
  *   statusForSuscription: boolean
  *   messageSuscriptor: string
  *   tagProductFreeShipping: string
  *   tagExcluyenFreeShipping: string,
  *   tagCustomerAbandonedCartFreeShipping: string
  *   tagCustomerSuscriptorExcluyenFreeShipping: string
  * }}
  */

  const configuration = JSON.parse(
    input?.discountNode?.metafield?.value ?? "{}"
  );

  if (!configuration.percentage ) {
    return EMPTY_DISCOUNT;
  }

  const cartTotal = parseFloat(input.cart.cost.subtotalAmount.amount ?? "0.0");
  const isOneFirstOrder = input.cart.buyerIdentity?.customer?.numberOfOrders == 0?true:false;

  let productTag = false;
  let productExclude = false;
  let cantProducts = 0;
  let targets = [];
  let valueAttributeRate1 = parseFloat(input.cart?.price_transport_1?.value ?? "0.0");
  let valueAttributeRate2 = parseFloat(input.cart?.price_transport_2?.value ?? "0.0");
  let valueAttributeRate3 = parseFloat(input.cart?.price_transport_3?.value ?? "0.0");
  let valueRate1 = 0.0;
  let valueRate2 = 0.0;
  let valueRate3 = 0.0;
  let targetMicrotarifario1 = [];
  let targetMicrotarifario2 = [];
  let targetMicrotarifario3 = [];
  let message = "";
  let customerTagAbandonedCart = false;
  let customerTagSuscriptor = false;

  let jsonRates = configuration.dataRates != undefined &&  configuration.dataRates != null && configuration.dataRates != ""?JSON.parse(configuration.dataRates):[];
  let arrayRates = jsonRates?.rates;

  let tagCustomerAbandonedCart = configuration.tagCustomerAbandonedCartFreeShipping?.split(",");
  let tagCustomerSuscriptor = configuration.tagCustomerSuscriptorExcluyenFreeShipping?.split(",");
  let tagProduct = configuration.tagProductFreeShipping?.split(",");
  let tagExcludeProduct = configuration.tagExcluyenFreeShipping?.split(",");
  
  if(tagCustomerAbandonedCart?.length > 0){
    tagCustomerAbandonedCart.map(element => {
      if(input.cart.buyerIdentity?.customer?.hasTags.find(tag => tag.tag.toLocaleUpperCase() == element.toLocaleUpperCase() && tag.hasTag) != undefined){
        customerTagAbandonedCart = true;
      }
    });
  }

  if(tagCustomerSuscriptor?.length > 0){
    tagCustomerSuscriptor.map(element => {
      if(input.cart.buyerIdentity?.customer?.hasTags.find(tag => tag.tag.toLocaleUpperCase() == element.toLocaleUpperCase() && tag.hasTag) != undefined){
        customerTagSuscriptor = true;
      }
    });
  }

  const deliveryOptionsApplied = (options) => {
    options
    .flatMap(group => group.deliveryOptions)
    .map(option => {
      const delivery = /** @type {CartDeliveryOption} */ (option);

      if(delivery.code == configuration.codeRate1FreeShippingApply){
        targets.push({
          deliveryOption: {
            handle: delivery.handle
          }
        })
      }else if(delivery.code == configuration.codeRate2FreeShippingApply){
        targets.push({
          deliveryOption: {
            handle: delivery.handle
          }
        })
      }else if(delivery.code == configuration.codeRate3FreeShippingApply){
        targets.push({
          deliveryOption: {
            handle: delivery.handle
          }
        })
      }else if(delivery.code == configuration.codeRate4FreeShippingApply){
        targets.push({
          deliveryOption: {
            handle: delivery.handle
          }
        })
      }else if(delivery.code?.includes(configuration.codeRate5FreeShippingApply)){
        targets.push({
          deliveryOption: {
            handle: delivery.handle
          }
        })
      }
    })
  }

  input.cart.lines
  .filter(line => line.merchandise.__typename == "ProductVariant")
  .map(line => {
    cantProducts += line.quantity;
    const variant = /** @type {ProductVariant} */ (line.merchandise);
    if(tagProduct?.length > 0){
      tagProduct.map(element => {
        if(variant.product.hasTags?.find(tag => tag.tag.toLocaleUpperCase() == element.toLocaleUpperCase() && tag.hasTag) != undefined){
          productTag = true;
        }
      });
    }

    if(tagExcludeProduct?.length > 0){
      tagExcludeProduct.map(element => {
        if(variant.product.hasTags?.find(tag => tag.tag.toLocaleUpperCase() == element.toLocaleUpperCase() && tag.hasTag) != undefined){
          productExclude = true;
        }
      });
    }
  })

  console.log(productTag);

  if(configuration.statusFreeShipping && cartTotal >= configuration.totalBuy){
    deliveryOptionsApplied(input.cart.deliveryGroups);
    message = "Envío gratis por total en compra";
  }else if(configuration.statusFreeForTagShipping && productTag){
    deliveryOptionsApplied(input.cart.deliveryGroups);
    message = "Envío gratis por tag";
  }else if(configuration.statusFreeForCantProductShipping && cantProducts >= configuration.cantProducts){
    deliveryOptionsApplied(input.cart.deliveryGroups);
    message = "Envío gratis por cantidad de productos";
  }else if(configuration.statusClientAbandonedCartShipping && customerTagAbandonedCart){
    deliveryOptionsApplied(input.cart.deliveryGroups);
    message = "ENVIO GRATIS por Carritos Abandonados";
  }else if(configuration.statusForSuscription && configuration.messageSuscriptor && isOneFirstOrder && customerTagSuscriptor && productExclude == false){
    deliveryOptionsApplied(input.cart.deliveryGroups);
    message = configuration.messageSuscriptor;
  }else if(configuration.statusMicrotarifario && configuration.codeRate1 != "" && configuration.codeRate2 != "" && configuration.codeRate3 != ""){
    input.cart.deliveryGroups
      .flatMap(group => group.deliveryOptions)
      .map(option => {
        const delivery = /** @type {CartDeliveryOption} */ (option);
        if(delivery.code == configuration.codeRate1){
          console.log(valueAttributeRate1);
          valueRate1 =  parseFloat(delivery.cost.amount) - valueAttributeRate1
          targetMicrotarifario1.push({
            deliveryOption: {
              handle: delivery.handle
            }
          })
        }else if(delivery.code == configuration.codeRate2){
          console.log(valueAttributeRate2)
          valueRate2 = parseFloat(delivery.cost.amount) - valueAttributeRate2
          targetMicrotarifario2.push({
            deliveryOption: {
              handle: delivery.handle
            }
          })
        }else if(delivery.code == configuration.codeRate3){
          console.log(valueAttributeRate3);
          valueRate3 = parseFloat(delivery.cost.amount) - valueAttributeRate3
          targetMicrotarifario3.push({
            deliveryOption: {   
              handle: delivery.handle
            }
          })
        }
    });
  }else{
    if(input.cart.deliveryGroups.length > 0){
      let arrayDiscounts = [];

      input.cart.deliveryGroups[0].deliveryOptions
      .map(option => {
        const delivery = /** @type {CartDeliveryOption} */ (option);
        if(arrayRates?.find(element => element?.code == delivery?.code && element?.zone == input.cart.deliveryGroups[0]?.deliveryAddress?.provinceCode ) != undefined){
          if(parseFloat(delivery?.cost?.amount) > parseFloat(arrayRates?.find(element => element?.code == delivery?.code && element?.zone == input.cart.deliveryGroups[0]?.deliveryAddress?.provinceCode )?.cost)){
            arrayDiscounts.push({
              value: {
                fixedAmount: {
                  amount: arrayRates?.find(element => element?.code == delivery?.code && element?.zone == input.cart.deliveryGroups[0]?.deliveryAddress?.provinceCode )?.cost
                }
              },
              targets: [
                {
                  deliveryOption: {   
                    handle: delivery.handle
                  }
                }
              ],
              message: "Descuento en transportadoras"  
            })
          }else{
            return EMPTY_DISCOUNT;
          }
          
        }else if(arrayRates?.find(element => element?.code == delivery?.code && element?.zone == "COL") != undefined){
          if(parseFloat(delivery?.cost?.amount) > parseFloat(arrayRates?.find(element => element?.code == delivery?.code && element?.zone == input.cart.deliveryGroups[0]?.deliveryAddress?.provinceCode )?.cost)){
            arrayDiscounts.push({
              value: {
                fixedAmount: {
                  amount: arrayRates?.find(element => element?.code == delivery?.code && element?.zone == input.cart.deliveryGroups[0]?.deliveryAddress?.provinceCode )?.cost
                }
              },
              targets: [
                {
                  deliveryOption: {   
                    handle: delivery.handle
                  }
                }
              ],
              message: "Descuento en transportadoras"  
            })
          }else{
            return EMPTY_DISCOUNT;
          }
        }else{
          return EMPTY_DISCOUNT;
        }
      });

      return {
        discounts: arrayDiscounts
      };
    }else{
      targets = [];
    }
  }

  if(targets.length > 0){
    return {
      discounts: [
        {
          targets,
          value: {
            percentage: {
              // Use the configured percentage instead of a hardcoded value
              value: configuration.percentage.toString()
            }
          },
          message: message
        }
      ]
    };
  }else if(configuration.statusMicrotarifario){
    return {
      discounts: [
        {
          value: {
            fixedAmount: {
              // Use the configured percentage instead of a hardcoded value
              amount: valueRate1
            }
          },
          targets: targetMicrotarifario1,
          message: configuration.messageMicrotarifario
        },
        {
          value: {
            fixedAmount: {
              // Use the configured percentage instead of a hardcoded value
              amount: valueRate2
            }
          },
          targets: targetMicrotarifario2,
          message: configuration.messageMicrotarifario
        },
        {
          value: {
            fixedAmount: {
              // Use the configured percentage instead of a hardcoded value
              amount: valueRate3
            }
          },
          targets: targetMicrotarifario3,
          message: configuration.messageMicrotarifario
        }
      ]
    };
  }else{
    return EMPTY_DISCOUNT;
  }
};