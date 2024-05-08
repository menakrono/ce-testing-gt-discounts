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
  * }}
  */

  const configuration = JSON.parse(
    input?.discountNode?.metafield?.value ?? "{}"
  );

  if (!configuration.percentage ) {
    return EMPTY_DISCOUNT;
  }

  const cartTotal = parseFloat(input.cart.cost.subtotalAmount.amount ?? "0.0");
  let productTag = false;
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

  input.cart.lines
  .filter(line => line.merchandise.__typename == "ProductVariant")
  .map(line => {
    cantProducts += line.quantity;
    const variant = /** @type {ProductVariant} */ (line.merchandise);
    if(variant.product.hasAnyTag){
      productTag = true;
    }
  })

  if(configuration.statusFreeShipping && cartTotal >= configuration.totalBuy){
    targets = input.cart.deliveryGroups
      .map(option => {
        const delivery = /** @type {CartDeliveryGroup} */ (option);
        return /** @type {Target} */ ({
          deliveryGroup: {
            id: delivery.id
          }
        });
    });
    message = "Envío gratis por total en compra";
  }else if(configuration.statusFreeForTagShipping && productTag){
    targets = input.cart.deliveryGroups
      .map(option => {
        const delivery = /** @type {CartDeliveryGroup} */ (option);
        return /** @type {Target} */ ({
          deliveryGroup: {
            id: delivery.id
          }
        });
    });
    message = "Envío gratis por tag";
  }else if(configuration.statusFreeForCantProductShipping && cantProducts >= configuration.cantProducts){
    targets = input.cart.deliveryGroups
      .map(option => {
        const delivery = /** @type {CartDeliveryGroup} */ (option);
        return /** @type {Target} */ ({
          deliveryGroup: {
            id: delivery.id
          }
        });
    });
    message = "Envío gratis por cantidad de productos";
  }else if(configuration.statusMicrotarifario && configuration.codeRate1 != "" && configuration.codeRate2 != "" && configuration.codeRate3 != ""){
    input.cart.deliveryGroups
      .flatMap(group => group.deliveryOptions)
      .map(option => {
        const delivery = /** @type {CartDeliveryOption} */ (option);
        if(delivery.code == configuration.codeRate1){
          valueRate1 =  parseFloat(delivery.cost.amount) - valueAttributeRate1
          targetMicrotarifario1.push({
            deliveryOption: {
              handle: delivery.handle
            }
          })
        }else if(delivery.code == configuration.codeRate2){
          valueRate2 = parseFloat(delivery.cost.amount) - valueAttributeRate2
          targetMicrotarifario2.push({
            deliveryOption: {
              handle: delivery.handle
            }
          })
        }else if(delivery.code == configuration.codeRate3){
          valueRate3 = parseFloat(delivery.cost.amount) - valueAttributeRate3
          targetMicrotarifario3.push({
            deliveryOption: {   
              handle: delivery.handle
            }
          })
        }
    });
  }else{
    targets = [];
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