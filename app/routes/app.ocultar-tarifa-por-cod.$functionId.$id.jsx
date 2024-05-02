import { useState, useEffect, useCallback } from "react";
import {
  Banner,
  Card,
  FormLayout,
  Layout,
  Page,
  TextField,
  Checkbox,
  Select,
  Text 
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
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);

  if (id != "new") {
    const gid = `gid://shopify/DeliveryCustomization/${id}`;

    const response = await admin.graphql(
      `#graphql
        query getDeliveryCustomization($id: ID!) {
          deliveryCustomization(id: $id) {
            id
            title
            enabled
            metafield(namespace: "$app:checkout-extensibility-chile", key: "function-configuration") {
              id
              value
            }
          }
        }`,
      {
        variables: {
          id: gid,
        },
      }
    );

    const responseJson = await response.json();
    const deliveryCustomization = responseJson.data.deliveryCustomization;
    const metafieldValue = JSON.parse(deliveryCustomization.metafield.value);

    return {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codeRate: metafieldValue.codeRate,
        codeRateUrbanex: metafieldValue.codeRateUrbanex,
        codeState: metafieldValue.codeState,
        city: metafieldValue.city,
        country: metafieldValue.country,
        selectedTags: metafieldValue.selectedTags,
        namespaceCobertura: metafieldValue.namespaceCobertura,
        namespaceCobertura1: metafieldValue.namespaceCobertura1,
        namespaceCobertura2: metafieldValue.namespaceCobertura2,
        keyCobertura: metafieldValue.keyCobertura,
        keyCobertura1: metafieldValue.keyCobertura1,
        keyCobertura2: metafieldValue.keyCobertura2,
        totalCart: metafieldValue.totalCart,
        states: metafieldValue.states,
        citiesState1: metafieldValue.citiesState1
      }),
    };
  }

  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      codeRate: "",
      codeRateUrbanex: "",
      codeState: "",
      city: "",
      country: "",
      selectedTags: "",
      namespaceCobertura: "",
      namespaceCobertura1: "",
      namespaceCobertura2: "",
      keyCobertura: "",
      keyCobertura1: "",
      keyCobertura2: "",
      totalCart: "",
      states: "",
      citiesState1: ""
    }),
  };
};

export const action = async ({ params, request }) => {
  const { functionId, id } = params;
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const codeRate = formData.get("codeRate");
  const codeRateUrbanex = formData.get("codeRateUrbanex");
  const country = formData.get("country");
  const codeState = formData.get("codeState");
  const city = formData.get("city");
  const selectedTags = formData.get("selectedTags").split(",");
  const namespaceCobertura = formData.get("namespaceCobertura");
  const namespaceCobertura1 = formData.get("namespaceCobertura1");
  const namespaceCobertura2 = formData.get("namespaceCobertura2");
  const keyCobertura = formData.get("keyCobertura");
  const keyCobertura1 = formData.get("keyCobertura1");
  const keyCobertura2 = formData.get("keyCobertura2");
  const totalCart = formData.get("totalCart");
  const states = formData.get("states");
  const citiesState1 = formData.get("citiesState1");


  const deliveryCustomizationInput = {
    functionId,
    title: `Ocultar tarifa por cobertura`,
    enabled: true,
    metafields: [
      {
        namespace: "$app:checkout-extensibility-chile",
        key: "function-configuration",
        type: "json",
        value: JSON.stringify({
            codeRate,
            codeRateUrbanex,
            city,
            codeState,
            country,
            selectedTags,
            namespaceCobertura,
            namespaceCobertura1,
            namespaceCobertura2,
            keyCobertura,
            keyCobertura1,
            keyCobertura2,
            totalCart,
            states,
            citiesState1
        }),
      },
    ],
  };

  if (id != "new") {
    const response = await admin.graphql(
      `#graphql
        mutation updateDeliveryCustomization($id: ID!, $input: DeliveryCustomizationInput!) {
          deliveryCustomizationUpdate(id: $id, deliveryCustomization: $input) {
            deliveryCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          id: `gid://shopify/DeliveryCustomization/${id}`,
          input: deliveryCustomizationInput,
        },
      }
    );

    const responseJson = await response.json();
    const errors = responseJson.data.deliveryCustomizationUpdate?.userErrors;

    return json({ errors });
  } else {
    const response = await admin.graphql(
      `#graphql
        mutation createDeliveryCustomization($input: DeliveryCustomizationInput!) {
          deliveryCustomizationCreate(deliveryCustomization: $input) {
            deliveryCustomization {
              id
            }
            userErrors {
              message
            }
          }
        }`,
      {
        variables: {
          input: deliveryCustomizationInput,
        },
      }
    );

    const responseJson = await response.json();
    const errors = responseJson.data.deliveryCustomizationCreate?.userErrors;

    return json({ errors });
  }
};

export default function DeliveryCustomization() {
  const submit = useSubmit();
  const actionData = useActionData();
  const navigation = useNavigation();
  const loaderData = useLoaderData();

  const initialListResultLocation = [
    { label: '', value: '' }
  ]

  const initialListResultState = [
    { value: '', label: '', status: false }
  ]
  
  const [codeRate, setCodeRate] = useState(loaderData.codeRate);
  const [codeRateUrbanex, setCodeRateUrbanex] = useState(loaderData.codeRateUrbanex);
  const [codeState, setCodeState] = useState(loaderData.codeState);
  const [city, setCity] = useState(loaderData.city);
  const [result, setResult] = useState(initialListResultLocation);
  const [cobertura, setCobertura] = useState(loaderData.cobertura);
  const [country, setCountry] = useState(loaderData.country);
  const [selectedTags, setSelectedTags] = useState(loaderData.selectedTags);
  const [namespaceCobertura, setNamespaceCobertura] = useState(loaderData.namespaceCobertura);
  const [namespaceCobertura1, setNamespaceCobertura1] = useState(loaderData.namespaceCobertura1);
  const [namespaceCobertura2, setNamespaceCobertura2] = useState(loaderData.namespaceCobertura2);
  const [keyCobertura, setKeyCobertura] = useState(loaderData.keyCobertura);
  const [keyCobertura1, setKeyCobertura1] = useState(loaderData.keyCobertura1);
  const [keyCobertura2, setKeyCobertura2] = useState(loaderData.keyCobertura2);
  const [totalCart, setNameTotalCart] = useState(loaderData.totalCart);
  const [states, setStates] = useState(loaderData.states);
  const [citiesState1, setCitiesState1] = useState();
  const [statesCountry, setStatesCountry] = useState(initialListResultState);
  

  useEffect(() => {
    if (loaderData) {
      const parsedData = JSON.parse(loaderData.body);
      setCodeRate(parsedData.codeRate);
      setCodeRateUrbanex(parsedData.codeRateUrbanex);
      setCodeState(parsedData.codeState);
      setCity(parsedData.city);
      setCountry(parsedData.country);
      setSelectedTags(parsedData.selectedTags == "undefined"?"":parsedData.selectedTags);
      setNamespaceCobertura(parsedData.namespaceCobertura);
      setNamespaceCobertura1(parsedData.namespaceCobertura1);
      setNamespaceCobertura2(parsedData.namespaceCobertura2);
      setKeyCobertura(parsedData.keyCobertura);
      setNameTotalCart(parsedData.totalCart);
      const infoCountry = countries.find(element => element.value == parsedData.country).states;
      const resultList = [...infoCountry];
      let infoFinalStates = "";
      setStatesCountry(resultList)
      for(let i = 0; i < resultList.length; i++){
        if(resultList[i].status){
          infoFinalStates = infoFinalStates + resultList[i].value + ","
        }
      }
      setStates(infoFinalStates);
      
      let archivoRates = "";
      let fieldFileConfiguration = [];
      switch(parsedData.country){
        case 'Colombia':
          archivoRates = "https://cdn.shopify.com/s/files/1/0275/8420/0792/files/cobertura_colombia_CE.csv?v=1705332599";
          fieldFileConfiguration = [
            {
              "level_1": 0,
              "level_2": 1,
              "coverage": 2
            }
          ]
          break;
        case 'Peru':
          archivoRates = "https://cdn.shopify.com/s/files/1/0351/6602/7916/files/cobertura_peru_CE.csv?v=1705333244";
          fieldFileConfiguration = [
            {
              "level_1": 1,
              "level_2": 2,
              "level_3": 3,
              "zip": 0,
              "coverage": 8
            }
          ]
          break;
        case 'Chile':
          archivoRates = "https://cdn.shopify.com/s/files/1/0542/1285/3931/files/cobertura_chile_CE.csv?v=1705333039";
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
          archivoRates = "https://cdn.shopify.com/s/files/1/0250/1433/7599/files/cobertura_mexico_CE.csv?v=1705333139"; 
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
            let infoState = countries.find(element => element.value == parsedData.country).states;
            let allRows = data.split(/\r?\n|\r/);
            let level1Position = "";
            let level2Position = "";
            let levelCoveragePosition = 0;
            let coveragePosition = 0;
            
            switch(parsedData.country){
              case 'Colombia':
                fieldFileConfiguration.find(element => {
                  level1Position = element.level_1;
                  level2Position = element.level_2;
                  levelCoveragePosition = element.level_2;
                  coveragePosition = element.coverage
                });
                break;
              case 'Peru':
                fieldFileConfiguration.find(element => {
                  level1Position = element.level_1;
                  level2Position = element.level_2;
                  levelCoveragePosition = element.level_3;
                  coveragePosition = element.coverage
                });
                break;  
              case 'Chile':
                fieldFileConfiguration.find(element => {
                  level1Position = element.level_1;
                  level2Position = element.level_2;
                  levelCoveragePosition = element.level_4;
                  coveragePosition = element.coverage
                });
                break;  
              case 'Mexico':    
                fieldFileConfiguration.find(element => {
                  level1Position = element.level_1;
                  level2Position = element.level_2;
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

            let arrayinfoState = []
            for(let index = 0; index < infoState.length; index++){
              //let citiesForState = allRows.filter(element => element.includes(infoState[index].label));
              let arrayCitiesOfState = []
              for (let singleRow = 0; singleRow < allRows.length; singleRow++) {
                let rowCells = allRows[singleRow].split(';');
                if(singleRow > 0){
                  if(rowCells[level1Position] != undefined && rowCells[level1Position] != null && rowCells[level1Position] != ""){
                    if(rowCells[level1Position] == infoState[index].label){
                      arrayCitiesOfState.push(quitarAcentos(rowCells[level2Position]));
                    }
                    
                  }
  
                }
              }
              if(arrayCitiesOfState.length > 0){
                arrayinfoState.push({
                  state: infoState[index].value,
                  cities: arrayCitiesOfState
                })
              }
            }

            const resultList = [...arrayinfoState];
            setResult(resultList)
            
            console.log(resultList)
            
            //setCobertura(checkboxesCityChecked)
          });
    }
  }, [loaderData]);

  const isLoading = navigation.state === "submitting";

  useEffect(() => {
    
    if (actionData?.errors.length === 0) {
      open('shopify:admin/settings/shipping/customizations', '_top')
    }
  }, [actionData?.errors]);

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
  submit({ codeRate, codeRateUrbanex, country, codeState, city, selectedTags, namespaceCobertura, namespaceCobertura1, namespaceCobertura2, keyCobertura, keyCobertura1, keyCobertura2, totalCart, states }, { method: "post" });
};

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
    {label: 'Urbano mp', value: 'Urbano mp'}
];

const quitarAcentos = (cadena) => {
  const acentos = {'á':'a','é':'e','í':'i','ó':'o','ú':'u','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U'};
  const wordNew = cadena.split('').map( letra => acentos[letra] || letra).join('').toString()
  return wordNew.toLocaleUpperCase();	
}

const countries = [
  {label: 'Selecciona el pais', value: ''},
  {label: 'Chile', value: 'Chile', states:[
    {
      value: 'AP',
      label: 'Arica y Parinacota',
      status: true
    },
    {
      value: 'TA',
      label: 'Tarapacá',
      status: true
    },
    {
      value: 'AN',
      label: 'Antofagasta',
      status: true
    },
    {
      value: 'AT',
      label: 'Atacama',
      status: true
    },
    {
      value: 'CO',
      label: 'Coquimbo',
      status: true
    },
    {
      value: 'VS',
      label: 'Valparaíso',
      status: true
    },
    {
      value: 'RM',
      label: 'Metropolitana de Santiago',
      status: true
    },
    {
      value: 'LI',
      label: 'Libertador General Bernardo O`Higgins',
      status: true
    },
    {
      value: 'ML',
      label: 'Maule',
      status: true
    },
    {
      value: 'NB',
      label: 'Ñuble',
      status: true
    },
    {
      value: 'BI',
      label: 'Bío - Bío',
      status: true
    },
    {
      value: 'AR',
      label: 'Araucanía',
      status: true
    },
    {
      value: 'LR',
      label: 'Los Ríos',
      status: true
    },
    {
      value: 'LL',
      label: 'Los Lagos',
      status: true
    },
    {
      value: 'AI',
      label: 'Aysén',
      status: true
    },
    {
      value: 'MA',
      label: 'Magallanes y la Antartica Chilena',
      status: true
    }
  ]},
  {label: 'México', value: 'Mexico', states:[
    {
      value: 'AGS',
      label: 'Aguascalientes',
      status: true
    },
    {
      value: 'BC',
      label: 'Baja California',
      status: true
    },
    {
      value: 'BCS',
      label: 'Baja California Sur',
      status: true
    },
    {
      value: 'CAMP',
      label: 'Campeche',
      status: true
    },
    {
      value: 'CHIS',
      label: 'Chiapas',
      status: true
    },
    {
      value: 'CHIH',
      label: 'Chihuahua',
      status: true
    },
    {
      value: 'DF',
      label: 'Ciudad de México',
      status: true
    },
    {
      value: 'LI',
      label: 'Coahuila de Zaragoza',
      status: true
    },
    {
      value: 'COL',
      label: 'Colima',
      status: true
    },
    {
      value: 'DGO',
      label: 'Durango',
      status: true
    },
    {
      value: 'GRO',
      label: 'Estado de Guerrero',
      status: true
    },
    {
      value: 'HGO',
      label: 'Estado de Hidalgo',
      status: true
    },
    {
      value: 'MEX',
      label: 'Estado de México',
      status: true
    },
    {
      value: 'GTO',
      label: 'Guanajuato',
      status: true
    },
    {
      value: 'JAL',
      label: 'Jalisco',
      status: true
    },
    {
      value: 'MICH',
      label: 'Michoacán',
      status: true
    },
    {
      value: 'MOR',
      label: 'Morelos',
      status: true
    },
    {
      value: 'NAY',
      label: 'Nayarit',
      status: true
    },
    {
      value: 'NL',
      label: 'Nuevo León',
      status: true
    },
    {
      value: 'OAX',
      label: 'Oaxaca',
      status: true
    },
    {
      value: 'PUE',
      label: 'Puebla',
      status: true
    },
    {
      value: 'QRO',
      label: 'Querétaro',
      status: true
    },
    {
      value: 'Q ROO',
      label: 'Quintana Roo',
      status: true
    },
    {
      value: 'SLP',
      label: 'San Luis Potosí',
      status: true
    },
    {
      value: 'SIN',
      label: 'Sinaloa',
      status: true
    },
    {
      value: 'SON',
      label: 'Sonora',
      status: true
    },
    {
      value: 'TAB',
      label: 'Tabasco',
      status: true
    },
    {
      value: 'TAMPS',
      label: 'Tamaulipas',
      status: true
    },
    {
      value: 'TLAX',
      label: 'Tlaxcala',
      status: true
    },
    {
      value: 'VER',
      label: 'Veracruz',
      status: true
    },
    {
      value: 'YUC',
      label: 'Yucatán',
      status: true
    },
    {
      value: 'ZAC',
      label: 'Zacatecas',
      status: true
    }
  ]},
  {label: 'Colombia', value: 'Colombia', states: [
    {
      value: 'AMA',
      label: 'Amazonas',
      status: false
    },
    {
      value: 'DC',
      label: 'Bogotá',
      status: true
    },
    {
      value: 'ANT',
      label: 'Antioquia',
      status: true
    },
    {
      value: 'ARA',
      label: 'Arauca',
      status: true
    },
    {
      value: 'ATL',
      label: 'Atlantico',
      status: true
    },
    {
      value: 'BOL',
      label: 'Bolivar',
      status: true
    },
    {
      value: 'BOY',
      label: 'Boyaca',
      status: true
    },
    {
      value: 'CAL',
      label: 'Caldas',
      status: true
    },
    {
      value: 'CAQ',
      label: 'Caqueta',
      status: true
    },
    {
      value: 'CAS',
      label: 'Casanare',
      status: true
    },
    {
      value: 'CAU',
      label: 'Cauca',
      status: true
    },
    {
      value: 'CES',
      label: 'Cesar',
      status: true
    },
    {
      value: 'CHO',
      label: 'Choco',
      status: true
    },
    {
      value: 'COR',
      label: 'Cordoba',
      status: true
    },
    {
      value: 'CUN',
      label: 'Cundinamarca',
      status: true
    },
    {
      value: 'GUV',
      label: 'Guaviare',
      status: true
    },
    {
      value: 'HUI',
      label: 'Huila',
      status: true
    },
    {
      value: 'LAG',
      label: 'La Guajira',
      status: true
    },
    {
      value: 'MAG',
      label: 'Magdalena',
      status: true
    },
    {
      value: 'MET',
      label: 'Meta',
      status: true
    },
    {
      value: 'NAR',
      label: 'Nariño',
      status: true
    },
    {
      value: 'NSA',
      label: 'Norte de Santander',
      status: true
    },
    {
      value: 'PUT',
      label: 'Putumayo',
      status: true
    },
    {
      value: 'QUI',
      label: 'Quindio',
      status: true
    },
    {
      value: 'RIS',
      label: 'Risaralda',
      status: true
    },
    {
      value: 'SAN',
      label: 'Santander',
      status: true
    },
    {
      value: 'SUC',
      label: 'Sucre',
      status: true
    },
    {
      value: 'TOL',
      label: 'Tolima',
      status: true
    },
    {
      value: 'VAC',
      label: 'Valle',
      status: true
    },
    {
      value: 'VAU',
      label: 'Vaupés',
      status: false
    },
    {
      value: 'VID',
      label: 'Vichada',
      status: false
    }
  ]},
  {label: 'Perú', value: 'Peru', states:[
    {
      value: 'PE-AMA',
      label: 'AMAZONAS',
      status: true
    },
    {
      value: 'PE-ANC',
      label: 'ANCASH',
      status: true
    },
    {
      value: 'PE-APU',
      label: 'APURIMAC',
      status: true
    },
    {
      value: 'PE-ARE',
      label: 'AREQUIPA',
      status: true
    },
    {
      value: 'PE-AYA',
      label: 'AYACUCHO',
      status: true
    },
    {
      value: 'PE-CAJ',
      label: 'CAJAMARCA',
      status: true
    },
    {
      value: 'PE-CUS',
      label: 'CUSCO',
      status: true
    },
    {
      value: 'PE-HUV',
      label: 'HUANCAVELICA',
      status: true
    },
    {
      value: 'PE-HUC',
      label: 'HUANUCO',
      status: true
    },
    {
      value: 'PE-ICA',
      label: 'ICA',
      status: true
    },
    {
      value: 'PE-JUN',
      label: 'JUNIN',
      status: true
    },
    {
      value: 'PE-LAL',
      label: 'LA LIBERTAD',
      status: true
    },
    {
      value: 'PE-LAM',
      label: 'LAMBAYEQUE',
      status: true
    },
    {
      value: 'PE-LIM',
      label: 'LIMA',
      status: true
    },
    {
      value: 'PE-LOR',
      label: 'LORETO',
      status: true
    },
    {
      value: 'PE-MDD',
      label: 'MADRE DE DIOS',
      status: true
    },
    {
      value: 'PE-MOQ',
      label: 'MOQUEGUA',
      status: true
    },
    {
      value: 'PE-PAS',
      label: 'PASCO',
      status: true
    },
    {
      value: 'PE-PIU',
      label: 'PIURA',
      status: true
    },
    {
      value: 'PE-PUN',
      label: 'PUNO',
      status: true
    },
    {
      value: 'PE-SAM',
      label: 'SAN MARTIN',
      status: true
    },
    {
      value: 'PE-TAC',
      label: 'TACNA',
      status: true
    },
    {
      value: 'PE-TUM',
      label: 'TUMBES',
      status: true
    },
    {
      value: 'PE-UCA',
      label: 'UCAYALI',
      status: true
    }
  ]}
];

const cities = [
  {label: 'Selecciona el ciudad', value: ''},
  {label: 'Bógota', value: 'BOGOTA'},
  {label: 'Medellin', value: 'MEDELLIN'}
];

const optionStates = [
  {label: 'Selecciona el región', value: ''},
  {label: 'Bógota', value: 'DC'},
  {label: 'Antioquia', value: 'ANT'}
]; 


const handleCountry = (e) => {
  const infoCountry = countries.find(element => element.value == e).states;
  const resultList = [...infoCountry];
  setStatesCountry(resultList)
  let infoFinalStates = "";
  for(let i = 0; i < resultList.length; i++){
    if(resultList[i].status){
      infoFinalStates = infoFinalStates + resultList[i].value + ","
    }
  }
  setStates(infoFinalStates)
  setCountry(e)
}



return (
  <Page
    title="Ocultar tarifa por cobertura"
    backAction={{
      content: "Delivery customizations",
      onAction: () => open('shopify:admin/settings/shipping/customizations', '_top')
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
                  onChange={handleCountry}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">{country == "Colombia" || country == "Peru"?"Departamentos":country == "Chile"?"Regiones":country == "Mexico"?"Estados":""}</Text>
              <FormLayout.Group>
                { 
                  statesCountry.map((element, index) => {
                    return (
                      <Checkbox id={"box"+index} key={index} label={element.label} value={element.value} onChange={setStatesCountry} checked={element.status} disabled={true}/>
                    )
                  })
                }
              </FormLayout.Group>
              <FormLayout.Group>
                <Select
                  name="codeRate"
                  label="Code Tarifa a ocultar"
                  options={options}
                  value={codeRate}
                  onChange={setCodeRate}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Cobertura por Tag</Text>
              <Text>Si es Colombia se usa el campo para Urbanex. <br/>Si es México para Chazki.</Text>
              <FormLayout.Group>
                <TextField label="Tags" value={selectedTags} onChange={setSelectedTags} autoComplete="on"/>
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Urbanex</Text>
              <FormLayout.Group>
                <Select
                  name="codeRateUrbanex"
                  label="Code Tarifa a ocultar Urbanex"
                  options={options}
                  value={codeRateUrbanex}
                  onChange={setCodeRateUrbanex}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="state"
                  label="Region"
                  options={optionStates}
                  value={codeState}
                  onChange={setCodeState}
                  disabled={isLoading}
                  requiredIndicator
                />
                <Select
                  name="city"
                  label="Ciudad"
                  options={cities}
                  value={city}
                  onChange={setCity}
                  disabled={isLoading}
                  requiredIndicator
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Namespace y Keys de shop</Text>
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
              <Text variant="headingMd" as="h6">Ocultar tarifa por valor del total de la compra</Text>
              <FormLayout.Group>
                <TextField
                  name="totalCart"
                  type="number"
                  label="Valor Total Carrito"
                  options={options}
                  value={totalCart}
                  onChange={setNameTotalCart}
                  disabled={isLoading}
                  requiredIndicator
                  autoComplete="off"
                />
              </FormLayout.Group>
              <Text variant="headingMd" as="h6">Ciudades, Colonias y localidades con cobertura</Text> 
              <FormLayout.Group>
                <TextField label={"Cobertura "+ (country == "Colombia" || country == "Peru"?"Departamento 1": country == "Chile"?"Región 1":country == "Mexico"?"Estado 1":"")} value={cobertura} onChange={setCobertura} autoComplete="on" multiline={4} disabled={true}/>
              </FormLayout.Group>
             
            </FormLayout>
          </Form>
        </Card>
      </Layout.Section>
    </Layout>
  </Page>
);
}
