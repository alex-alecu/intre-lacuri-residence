// bathroom floors that get tile (the other rooms come from layouts.js)
export const rooms = [
    {
        id: 'bath',
        name: 'Băi și spălătorie',
        side: 'SPAȚIU COMUN',
        area: 4.41,
        x: 6.2,
        z: 3.125,
        w: 1.8,
        d: 2.45,
        measurement: '1.80 × 2.45 / 1.95 × 2.375 m',
        primary: true,
        detail: 'Piatră și lemn natural',
        description: 'Căzi, vase WC suspendate și lavoare cu depozitare integrată.',
        visit: [
            6.85,
            4.4
        ]
    },
    {
        id: 'bath-right',
        name: 'Baia de est',
        side: 'ARIPA DE EST',
        area: 4.63,
        x: 8.25,
        z: 0,
        w: 1.95,
        d: 2.375,
        measurement: '1.95 × 2.375 m',
        primary: false,
        detail: '',
        description: '',
        visit: [
            9.35,
            1.35
        ]
    }
];
export const shell = [
    [
        -.4,
        .6
    ],
    [
        3.6,
        .6
    ],
    [
        3.6,
        -.4
    ],
    [
        14.6,
        -.4
    ],
    [
        14.6,
        8.475
    ],
    [
        13.95,
        8.475
    ],
    [
        13.95,
        8.25
    ],
    [
        8.25,
        8.25
    ],
    [
        8.25,
        10.15
    ],
    [
        3.95,
        10.15
    ],
    [
        3.95,
        10.3
    ],
    [
        -.4,
        10.3
    ]
];
export const balconies = [
    {
        name: 'Balconul de vest',
        area: 11.57,
        points: [
            [
                -1.7,
                -.7
            ],
            [
                3.6,
                -.7
            ],
            [
                3.6,
                .6
            ],
            [
                -.4,
                .6
            ],
            [
                -.4,
                4.2
            ],
            [
                -1.7,
                4.2
            ]
        ]
    },
    {
        name: 'Balconul de est',
        area: 11.05,
        points: [
            [
                11.5,
                -1.7
            ],
            [
                15.9,
                -1.7
            ],
            [
                15.9,
                3.7
            ],
            [
                14.6,
                3.7
            ],
            [
                14.6,
                -.4
            ],
            [
                11.5,
                -.4
            ]
        ]
    }
];
