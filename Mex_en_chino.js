const map = new maplibregl.Map({
            container: 'map',
            style: 'https://tiles.openfreemap.org/styles/bright', // Un estilo base simple
            center: [-102.5, 23.5], // Centro de México
            zoom: 5,
            // ¡La clave! Usa una fuente de tu sistema que tenga caracteres chinos
            localIdeographFontFamily: '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", serif'
        });

// Función para cargar ambos archivos en paralelo
async function cargarDatosCompletos() {
    try {
        // Cargar ambos JSON simultáneamente (más eficiente)
        const [capitalesRes, estadosRes] = await Promise.all([
            fetch('./capitales.json'),
            fetch('./estados.json')
        ]);
        
        const capitalesData = await capitalesRes.json();
        const estadosData = await estadosRes.json();

        // Extraer los arrays de capitales y estados  
        const capitalesArray = capitalesData.data || capitalesData.capitales || [];
        const estadosArray = estadosData.data || estadosData.estados || [];

        // Agregar la propiedad 'tipo' a cada elemento
        const capitalesConTipo = capitalesArray.map(item => ({
            ...item,
            tipo: 'capitals'
        }));
        
        const estadosConTipo = estadosArray.map(item => ({
            ...item,
            tipo: 'estado'
        }));
        
        // Combinar ambos arrays - Estados primero
        const todosLosDatos = [
            ...estadosConTipo,
            ...capitalesConTipo
        ];
        
        console.log(`Cargados: ${todosLosDatos.length} lugares (${capitalesData.capitales.length} capitales, ${estadosData.estados.length} estados)`);
        
        // Agregar al mapa
        agregarAlMapa(todosLosDatos);
        
    } catch (error) {
        console.error('Error cargando los datos:', error);
    }
}

function agregarAlMapa(datos) {
    // Construir GeoJSON
    const geojson = {
        type: 'FeatureCollection',
        features: datos.map(item => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [item.lon, item.lat]
            },
            properties: {
                caracter: item.caracter,
                pinyin: item.pinyin,
                name_es: item.name_es,
                tipo: item.tipo  // 'capital' o 'estado'
            }
        }))
    };
    
    // Añadir fuente y capa al mapa
    map.addSource('lugares-mexico', {
        type: 'geojson',
        data: geojson
    });
    
    // Capa con estilo según el tipo
    map.addLayer({
        id: 'caracteres-chinos',
        type: 'symbol',
        source: 'lugares-mexico',
        layout: {
            'text-field': ['format',
                ['get', 'caracter'], { 'font-scale': 1.2 },
                '\n', {},
                ['get', 'pinyin'], { 'font-scale': 0.7, 'text-color': '#666666' }
            ],
            'text-size': 18,
            'text-anchor': 'center'
        },
        paint: {
            'text-color': [
                'match',
                ['get', 'tipo'],
                'capitals', '#ffb700',    // Capitales en amarillo
                'estado', '#cc1100',     // Estados en azul
                '#000000'                 // Por defecto negro
            ],
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 2
        }
    });
}

function agregarEtiquetasAgua() {
    const etiquetasAgua = {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "geometry": { "type": "Point", "coordinates": [-94.5, 25.5] },
                "properties": { 
                    "nombre": "Golfo de México",
                    "caracter": "墨西哥湾",
                    "pinyin": "Mòxīgē wān"
                }
            },
            {
                "type": "Feature", 
                "geometry": { "type": "Point", "coordinates": [-112.0, 22.0] },
                "properties": { 
                    "nombre": "Océano Pacífico",
                    "caracter": "太平洋",
                    "pinyin": "Tàipíng yáng"
                }
            }
        ]
    };
    
    map.addSource('etiquetas-agua', {
        type: 'geojson',
        data: etiquetasAgua
    });
    
    map.addLayer({
        id: 'etiquetas-agua-chino',
        type: 'symbol',
        source: 'etiquetas-agua',
        layout: {
            'text-field': ['format',
                ['get', 'caracter'], { 'font-scale': 1.1 },
                '\n', {},
                ['get', 'pinyin'], { 'font-scale': 0.6, 'text-color': '#ffffff' }
            ],
            'text-size': 16,
            'text-anchor': 'center'
        },
        paint: {
            'text-color': '#ffffff',
            'text-halo-color': '#1e3a8a',
            'text-halo-width': 2
        }
    });
}

// Llamar la función cuando el mapa esté listo
map.on('load',() => {
    agregarEtiquetasAgua();
    cargarDatosCompletos();
});
