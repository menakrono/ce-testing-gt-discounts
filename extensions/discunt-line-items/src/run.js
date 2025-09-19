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
  *   statusSpecificProductForOther: boolean
  *   percentageSpecificProductForOther: number
  *   cantSpecificProductForOther: number
  *   cantSpecificProductForOtherY: number
  *   messageSpecificProductForOther: string
  *   selectedProductTags: string
  *   productDiscountForTag: string
  *   productDiscountForExcludeTag: string
  *   productDiscountForTagCashback: string
  *   productDiscountBuyXGetY: string
  *   productDiscountBuyXGetYExclude: string
  *   statusDiscountBuyXGetYByLineItems: boolean
  *   statusProductDiscountBasedOnOther: boolean
  *   productDiscountBasedOnOtherTag: string
  *   productDiscountBasedOnOtherConditionTag: string
  *   messageProductDiscountBasedOnOther: string
  *   percentageProductDiscountBasedOnOther: number
  * }}
  */
  const configuration = JSON.parse(
    input?.discountNode?.metafield?.value ?? "{}"
  );  

  let discounts = [];

  const infoDiscount = (type, percentage, targets, message) => {

    console.log('type', type);
    console.log('percentage', percentage);   
    console.log("targets", JSON.stringify(targets));
    console.log("message", message);
    
    

    if(targets.length){
      switch(type){
        case "percentage":
          discounts.push(
            {
              targets,
              value: {
                percentage: {
                  // Use the configured percentage instead of a hardcoded value
                  value: percentage.toString()
                }
              },
              message: message
            }
          )
          break;
        case "fixed_amount":
          discounts.push(
            {
              targets,
              value: {
                fixedAmount: {
                  // Use the configured percentage instead of a hardcoded value
                  amount: parseFloat(percentage.toString()),
                  appliesToEachItem : true
                },
                
              },
              message: message
            }
          )
          break;
  
      }
    }else{
      return EMPTY_DISCOUNT;
    }    
  }

  /**
   * Se usa para extraer productos hasta cierto tope
   * 
   * @param {Array} products 
   * @param {number} quantityMax 
   * @returns 
   */

  const extractProductsFromAMaximumQuantity = (products, quantityMax) => {
    let quantityAccumulated = 0;
    const productsExtracted = [];
  
    for (let product of products) {
      // Si la cantidad acumulada + la cantidad actual del producto no supera el tope
      if (quantityAccumulated + product.quantity <= quantityMax) {
        productsExtracted.push(product);
        quantityAccumulated += product.quantity;
      } else {
        // Si agregar el producto actual excedería el tope, ajustamos la cantidad del último producto
        const quantityRemaining = quantityMax - quantityAccumulated;
        if (quantityRemaining > 0) {
          productsExtracted.push({
            ...product,
            quantity: quantityRemaining  // Solo tomamos la cantidad que cabe en el tope
          });
        }
        break; 
      }
    }
  
    return productsExtracted;
  }

  const targets = (type, items, quantity, tag, tagExclude, tagCondition = "") => {
    console.log('type:', type);
    // console.log('items:', JSON.stringify(items));
    console.log('quantity:', quantity);
    console.log('tag:', tag);
    console.log('tagExclude:', tagExclude);
    console.log('tagCondition:', tagCondition);
    
    
    tag = tag ? tag.split(',').map(t => t.trim()).join('') : tag;

    console.log('Tag Modificado: ', tag);
    

    let productApplied = [];

    items.map(line => {
      const variant = /** @type {ProductVariant} */ (line.merchandise);
      switch(type){
        case "quantity":
          if(line.quantity >= quantity){
            productApplied.push(
              {
                productVariant: {
                  id: variant.id
                }
              }
            )
          }
          break;
        case "tags":
          if(variant.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() == tag?.toLocaleUpperCase() && element?.hasTag) != undefined){
            productApplied.push(
              {
                productVariant: {
                  id: variant.id
                }
              }
            )
          }
          break;
         case "tags_exclude":
          if(variant.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() == tag?.toLocaleUpperCase() && element?.hasTag == false) != undefined){
            productApplied.push(
              {
                productVariant: {
                  id: variant.id
                }
              }
            )
          }
          break; 
        case "tags_x_get_y":
          console.log("ingresa a tags_x_get_y")
          if(variant.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() == tag?.replace(/\,/gm,"")?.toLocaleUpperCase() && element?.hasTag) != undefined &&
            variant.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() == tagExclude?.replace(/\,/gm,"")?.toLocaleUpperCase() && element?.hasTag == false) != undefined){
              productApplied.push(
                {
                  id: variant.id,
                  cost: line?.cost?.subtotalAmount?.amount / line?.quantity,
                  quantity: line?.quantity
                }
              )
          }
          break;  

        case "product_by_condition":  
          if(tagCondition){
            const hasTagCondition = items.some(line => line.merchandise.product.hasTags?.some(tag => tag?.tag?.toLocaleUpperCase() === tagCondition?.replace(/\,/gm,"").toLocaleUpperCase() && tag?.hasTag));

            console.log("aqui ingresando al de condicion");
            console.log(hasTagCondition[0]);
                          
            if(hasTagCondition === true){
              if(variant.product.hasTags.find(element => element?.tag?.toLocaleUpperCase() === tag?.replace(/\,/gm,"")?.toLocaleUpperCase() && element?.hasTag)){
                productApplied.push(
                  {
                    id: variant.id,
                    cost: line?.cost?.subtotalAmount?.amount,
                    quantity: line?.quantity
                  }
                )
              }    
            }
          }  
        break; 
      }    
    });

    return productApplied;
  }

  if(configuration.statusSaleCantProduct == true && configuration.quantity > 0 && configuration.percentage > 0){
    infoDiscount("percentage", configuration.percentage, targets("quantity", input.cart.lines, configuration.quantity, ""), configuration.messageSaleCantProduct);
    
  }else if(configuration.statusSaleProductTag == true && configuration.percentageProductTag > 0){
    infoDiscount("percentage", configuration.percentageProductTag, targets("tags", input.cart.lines, 1, configuration.productDiscountForTag, ""), configuration.messageSaleProductTag);
      
  }else if(configuration.statusSaleProductExcludeTag == true && configuration.percentageProductExcludeTag > 0){
    infoDiscount("percentage", configuration.percentageProductExcludeTag, targets("tags_exclude", input.cart.lines, 1, configuration.productDiscountForExcludeTag, ""), configuration.messageSaleProductExcludeTag);
  }else if(configuration.statusSaleCashbackTag == true  && configuration.percentageCashbackTag > 0 && configuration.messageSaleCashbackTag ){
    infoDiscount("fixed_amount",configuration.percentageCashbackTag, targets("tags", input.cart.lines, 1, configuration.productDiscountForTagCashback,""), configuration.messageSaleCashbackTag);
  }

  /* Por Línea de Items */
  if(configuration.statusSpecificProductForOther == true && configuration.cantSpecificProductForOther > 0 && configuration.statusDiscountBuyXGetYByLineItems == true){

    // const arrayProductsFree = targets("tags_x_get_y", input.cart.lines, configuration.cantSpecificProductForOther, configuration.productDiscountBuyXGetY, configuration.productDiscountBuyXGetYExclude);

        const appliedLines = [];

        // 1. Agrupar líneas por store_selected
        function groupLinesByStoreSelected(lines, tag, tagExclude) {
          const groupedLinesMap = new Map();
      
          lines.forEach(line => {
              const hasTag = line.merchandise.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() === tag?.replace(/\,/gm,"")?.toLocaleUpperCase() && element?.hasTag) != undefined;
              const doesNotHaveTagExclude = line.merchandise.product.hasTags?.find(element => element?.tag?.toLocaleUpperCase() === tagExclude?.replace(/\,/gm,"")?.toLocaleUpperCase() && element?.hasTag == false) != undefined;
      
              if (!hasTag || !doesNotHaveTagExclude) return;
      
              const storeSelected = line.store_selected?.value ?? null;
      
              if (!groupedLinesMap.has(storeSelected)) {
                  groupedLinesMap.set(storeSelected, []);
              }
      
              groupedLinesMap.get(storeSelected).push(line);
          });
      
          // Convertimos el Map a un array de arrays y ordenamos por cost.amountPerQuantity de menor a mayor
          const groupedLines = Array.from(groupedLinesMap.values()).map(group => 
              group.sort((a, b) => parseFloat(a.cost.amountPerQuantity.amount) - parseFloat(b.cost.amountPerQuantity.amount))
          );
      
          return groupedLines;
      }

        // 2. Calcular la cantidad total de productos por grupo
        function calculateTotalQuantity(group) {
          return group.reduce((total, line) => total + line.quantity, 0);
        }

      

        // 4. Aplicar la promoción NxM
        function applyNxMPromotion(groupedLines, n, m) {
          console.log('Valor de N:', n);
          console.log('Valor de M:', m);
      
          groupedLines.forEach((group, index) => {
              console.log('---------------------------------------------------------');
      
              const totalQuantity = calculateTotalQuantity(group);
              console.log('Total de productos en el grupo:', totalQuantity);
      
              const discountTimes = Math.floor(totalQuantity / n); // Cuántas veces se aplica la promoción
              const linesToDiscount = discountTimes * m; // Total de productos a descontar
      
              console.log('Veces que aplica el descuento:', discountTimes);
              console.log(`Productos a descontar: ${linesToDiscount}`);
      
              let remainingDiscounts = linesToDiscount;
      
               group.forEach(line => {
                  if (remainingDiscounts > 0) {
                      const discountableQuantity = Math.min(line.quantity, remainingDiscounts);
                      console.log(`Descontando ${discountableQuantity} productos de la línea (ID: ${line.id})`);
      
                      // No modificar line.quantity aquí
                      remainingDiscounts -= discountableQuantity;
      
                      console.log('Descontado:', discountableQuantity);
      
                      // Usar cartLine en lugar de productVariant
                      appliedLines.push({
                          cartLine: {
                              id: line.id,
                              quantity: discountableQuantity
                          }
                      });
                  }
              });
      
              console.log(`Grupo ${index + 1}: Aplicada la promoción ${n}x${m}.`);
          });
      
          console.log('appliedLines', appliedLines);
      }
      
      


        // Agrupar líneas por store_selected
        const groupedLines = groupLinesByStoreSelected(input.cart.lines, configuration.productDiscountBuyXGetY, configuration.productDiscountBuyXGetYExclude);
        // console.log('Líneas agrupadas:', JSON.stringify(groupedLines));

        // Aplicar la promoción 4x3
        applyNxMPromotion(groupedLines, Number(configuration.cantSpecificProductForOther), Number(configuration.cantSpecificProductForOtherY)); //Grouped Lines, N, M  

        console.log('appliedLines', JSON.stringify(appliedLines));
        console.error('Hola Mundo');
        


    infoDiscount("percentage",configuration.percentageSpecificProductForOther, appliedLines, configuration.messageSpecificProductForOther);

  } else if(configuration.statusSpecificProductForOther == true && configuration.cantSpecificProductForOther > 0){
    console.log("ingresando a promo de mafe");
    let arrayProductsFree = [];
    /**
     * obtener los items que aplican
     */
    const productsAppliedPromo = targets("tags_x_get_y", input.cart.lines, configuration.cantSpecificProductForOther, configuration.productDiscountBuyXGetY, configuration.productDiscountBuyXGetYExclude);

    /**
     * validar la cantidad de productos que hay en el carrito, por medio de quantity de cada item
     */
    const countQuantityTarget = productsAppliedPromo.reduce((total, target) => total + target.quantity, 0);

    console.log('Cantidad de productos en el carro: ', countQuantityTarget);
    console.log('Cantidad de productos configurados para aplicar el combo: ', configuration.cantSpecificProductForOther);
    
    if(countQuantityTarget >= configuration.cantSpecificProductForOther){
    // const cantProductsFree = Math.floor(countQuantityTarget / (configuration.cantSpecificProductForOther / configuration.cantSpecificProductForOtherY));
    /**
     * Validar la cantidad de grupos posibles con base en la cantidad de productos configurados
     */
      const cantOfGroups = Math.floor(countQuantityTarget / configuration.cantSpecificProductForOther);
    /**
     * validar la cantidad de productos gratis sin
     */
      const cantProductsFree = Math.min(cantOfGroups * configuration.cantSpecificProductForOtherY, countQuantityTarget);

      console.log('Cantidad de grupos posibles: ',  cantOfGroups);      
      console.log('Cantidad de productos gratis: ', cantProductsFree);

      if(cantProductsFree > 0){
        /**
         * ordenar el array de productos de menor costo a mayor
         */
        const sortedLines = productsAppliedPromo?.sort((a, b) => a.cost  - b.cost );
        /**
         * obtener los items del array ordenado, dependiendo de los productos gratis.
         */
        const lowestPricedProducts = extractProductsFromAMaximumQuantity(sortedLines, cantProductsFree);
         /**
         * Obtener la cantidad total de productos de menor precio.
         */
        // const totalQuantityOfLowestPriced = lowestPricedProducts?.reduce((total, product) => total + product.quantity, 0);
        // console.log(totalQuantityOfLowestPriced);        
        /**
         * recorrer los productos con menor precio
         */
        lowestPricedProducts?.forEach((product) => {
          /**
           * crear el array de targets que se le pasa a discounts, indicando el id de la variante y su cantidad gratis.
           */
          arrayProductsFree.push({
            productVariant: {
              id: product?.id,
              quantity: product?.quantity
            }
          })
        });
      }

      infoDiscount("percentage",configuration.percentageSpecificProductForOther, arrayProductsFree, configuration.messageSpecificProductForOther);
    }    
  }

  if(configuration.statusProductDiscountBasedOnOther == true){
    console.log("ingresando a promo de mena")
    
    const productsAppliedPromo = targets("product_by_condition", input.cart.lines, 1, configuration.productDiscountBasedOnOtherTag, "", configuration.productDiscountBasedOnOtherConditionTag);

    // console.log(JSON.stringify(productsAppliedPromo), 'PROMO PRODUCTOS');

    if(productsAppliedPromo){

      let arrayProductsFree = [];

      productsAppliedPromo?.forEach((product) => {       
        arrayProductsFree.push({
          productVariant: {
            id: product?.id,
            quantity: product?.quantity
          }
        })
      });

      infoDiscount("percentage", configuration.percentageProductDiscountBasedOnOther, arrayProductsFree, configuration.messageProductDiscountBasedOnOther);

    }
  }
  
  

  if (!discounts.length) {
    console.error("No cart lines qualify for volume discount.");
    return EMPTY_DISCOUNT;
  }

  console.log('DESCUENTOS', JSON.stringify(discounts));
  

  return {
    discounts: discounts,
    discountApplicationStrategy: DiscountApplicationStrategy.First
  };
};