// @ts-check
import { DiscountApplicationStrategy } from "../generated/api";
/**
* @typedef {import("../generated/api").RunInput} RunInput
* @typedef {import("../generated/api").FunctionRunResult} FunctionRunResult
* @typedef {import("../generated/api").Target} Target
* @typedef {import("../generated/api").ProductVariant} ProductVariant
*/
/**
* @type {FunctionRunResult}
*/
const EMPTY_DISCOUNT = {
  discountApplicationStrategy: DiscountApplicationStrategy.First,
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
  *   quantity: number
  *   percentage: number
  *   statusSaleCantProduct: boolean
  *   messageSaleCantProduct: string
  *   statusSaleProductTag: boolean
  *   percentageProductTag: number
  *   messageSaleProductTag: string
  *   statusSaleProductExcludeTag: boolean
  *   percentageProductExcludeTag: number
  *   messageSaleProductExcludeTag: string
  *   statusSaleCashbackTag: boolean
  *   percentageCashbackTag: number
  *   messageSaleCashbackTag: string
  * }}
  */
  const configuration = JSON.parse(
    input?.discountNode?.metafield?.value ?? "{}"
  );

  let targets = []
  let countItems = 0;
  let message = "";
  let percentageValue = 0.0;
  let item_price = input.cart.lines[0].cost.subtotalAmount.amount;
  let item = /** @type {ProductVariant} */ (input.cart.lines[0].merchandise);
  let discounts = [];

  input.cart.lines
  .map(line => {
    countItems += line.quantity;
    const variant = /** @type {ProductVariant} */ (line.merchandise);
    if(line.cost.subtotalAmount.amount < item_price){
      item_price = line.cost.subtotalAmount.amount;
      item = variant;
    }
  });

  if(configuration.statusSaleCantProduct && configuration.quantity > 0 && configuration.percentage > 0){
    if(countItems >= configuration.quantity){
      input.cart.lines
      .map(line => {
          const variant = /** @type {ProductVariant} */ (line.merchandise);
          targets.push(
            {
              productVariant: {
                id: variant.id
              }
            }
          )
      });
      discounts.push(
        {
          targets,
          value: {
            percentage: {
              // Use the configured percentage instead of a hardcoded value
              value: configuration.percentage.toString()
            }
          },
          message: configuration.messageSaleCantProduct
        }
      )
    }
  }else if(configuration.statusSaleProductTag && configuration.percentageProductTag > 0){
      input.cart.lines
      .map(line => {
        const variant = /** @type {ProductVariant} */ (line.merchandise);
        if(variant.product.hasAnyTag){
          targets.push(
            {
              productVariant: {
                id: variant.id
              }
            }
          )
        }
      });
      discounts.push(
        {
          targets,
          value: {
            percentage: {
              // Use the configured percentage instead of a hardcoded value
              value: configuration.percentageProductTag.toString()
            }
          },
          message: configuration.messageSaleProductTag
        }
      )
  }else if(configuration.statusSaleProductExcludeTag && configuration.percentageProductExcludeTag > 0){
      input.cart.lines
      .map(line => {
        const variant = /** @type {ProductVariant} */ (line.merchandise);
        if(variant.product.hasAnyTag == false){
          targets.push(
            {
              productVariant: {
                id: variant.id
              }
            }
          )
        }
      });
      discounts.push(
        {
          targets,
          value: {
            percentage: {
              // Use the configured percentage instead of a hardcoded value
              value: configuration.percentageProductExcludeTag.toString()
            }
          },
          message: configuration.messageSaleProductExcludeTag
        }
      )
  }else if(configuration.statusSaleCashbackTag || configuration.percentageCashbackTag > 0 || configuration.messageSaleCashbackTag ){
      input.cart.lines
      .map(line => {
        const variant = /** @type {ProductVariant} */ (line.merchandise);
        if(variant.product.hasAnyTag){
          targets.push(
            {
              productVariant: {
                id: variant.id
              }
            }
          )
        }
      });
      discounts.push(
        {
          targets,
          value: {
            fixedAmount: {
              // Use the configured percentage instead of a hardcoded value
              amount: parseFloat(configuration.percentageCashbackTag.toString()),
              appliesToEachItem : true
            },
            
          },
          message: configuration.messageSaleCashbackTag
        }
      )
  }


  if (!targets.length) {
    console.error("No cart lines qualify for volume discount.");
    return EMPTY_DISCOUNT;
  }

  

  return {
    discounts: discounts,
    discountApplicationStrategy: DiscountApplicationStrategy.First
  };
};