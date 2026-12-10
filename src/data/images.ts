// Guaranteed local assets bundled inside src/assets/images/ plus Stitch URL fallbacks
export const LOCAL_IMAGES = {
  sledPush: '/src/assets/images/station_sled_push_1796899054230.jpg',
  skiergRow: '/src/assets/images/station_skierg_row_1796899056870.jpg',
  wallBall: '/src/assets/images/station_wall_ball_1796899055816.jpg',
  courseMap: '/src/assets/images/hyrox_race_course_map_1796899055494.jpg',
  avatarAhmet: '/src/assets/images/athlete_avatar_ahmet_1796899057750.jpg',
  avatarZeynep: '/src/assets/images/athlete_avatar_zeynep_1796899056906.jpg',
} as const;

export const IMAGE_ASSETS = LOCAL_IMAGES;

export const HYROX_IMAGES = {
  hyroxHeroGym:
    'https://lh3.googleusercontent.com/aida/ALJJyrA714vLzB4DooFiSUrKtZBxMyzMKOjL4i41SlRR-O6E5L9wt2mxgXpowRhpHljn63Bf-4c9AKGhPtNh29hwDVg1VQSNknRD1R1IkOV3562Xy-BU92mcLBvk-qrcLBGNtdjcyWQDe5SWfsA9QvvNhFknu_206fxH6njut5CL9-hn-LlcvjZPWbocOzHOYBloR0byuyfC-Qg1DTSXoWZsms7yPAFJmvrxeU5hoY2oVEBspjT-GasZxXA',
  stationSledPush: LOCAL_IMAGES.sledPush,
  stationSledPull:
    'https://lh3.googleusercontent.com/aida/ALJJyrDSqYXx0QJhwWYUoGBlSuHgG44-g-QHsJd6gUtSvslrwDIYh0gjh5peeuy_z-uz0lfgsAepV5WFas14BuosFlrszgHyhSecc_c9hDwlolpq77aFJAG-oyjLv2731F4_ozohguKtE5ELc16JZ8bcnu7EG5JJ-y-VPRsZls8t36j4SH2h-I90MleymG-_vK7LynLsqCmxgguQX8pUZTAu_zy1KhiuLv4RiDfQB3OGTS4yXyVJ0mLK8JKgdBh4',
  stationBurpeeBroadJump:
    'https://lh3.googleusercontent.com/aida/ALJJyrCOz2iWAq9_xb8ZOnf4PsbcT5rH2ufWqI6OzFSVknh5qcXSHugVjtX816ukmbv4hEFJm31MTDjM28oA6sdSqGHFCXpwEOypN6Bo77eq4MOUAoC1cuFhLJ9Aa5m4z1Hma6abYzwK9Jc_oAOy7WfMlj9N0eK-NZbDLZkaBvmsUGfa4kYHjf0t0Meu0J1qngJcQtFPXMe2fd0piIFkrZOnURrC3gl99s8BnINqAHX0vUejqTv6BkQIU--cnqxjW-6klJstuCg',
  stationSkiergRow: LOCAL_IMAGES.skiergRow,
  stationFarmersCarry:
    'https://lh3.googleusercontent.com/aida/ALJJyrBHBA69RQRd-6OUbBfJBH6fOaFMhq7DJlUFvUocIrkC3gy7GnvrQwJEQEh0vWW4tXo-gIKS_IoHBPrIDQej0IkqoxIgcyHcJ0CzLbaJezAx4qoK4YAYzKI4S0-eqhVslBdUYICfNNECrvo58Fjcnq0uua7vC8m2dsEqwGiKhHZ-MZESxI4me61H_vpjAY6n8riLOEIOXEglV5KyIdnduzzTlI5N88xDWiY3lbqKTf87h3v5mnU186bxSbnoEnHVuQ',
  stationSandbagLunges:
    'https://lh3.googleusercontent.com/aida/ALJJyrBHfTgiLFd099-whRL6cPN3ijk4eqmA7c9Vhtd4U4h8nZ7LYc9XJH4tSJen4qc1lESnRLY7s4e5N70_4Iev4gobvjLkJ-t-1--T02zbHWvfa-Y6l5W1dNuTdc_9gefDMpWl9BLxyVTd8IJ9dJSUTM-Hg1peVJYdsswsO7ccj4JrgSpf1r_QydIy1GA6xlGkCrdgZsfMr_Xbo07YQcJgYsh26oXeia6gOnHvSy9RzChB5wuVE0NKxM_RMeaZr0Q9hg',
  stationWallBall: LOCAL_IMAGES.wallBall,
  stationRoxzoneRun:
    'https://lh3.googleusercontent.com/aida/ALJJyrBD6Hh_z5x9IvmRpg1-NstTgSMnYcMSEw7LYPpQnloB92hbft96pUM0udf89CskdGR1Nxa2bYVxUswBLuEpMVv8_U6WpNcl80k8mpSo8xjf21gjaetHT5P-lnhF5AxQPiTZwNPUOCVnZTiUmiBOJAPwCl-pqCt_sgYYFrgCzdY8W9gNXCc4jeahURn_QjDqZX1UY0nUhm3tDu6cWqbxJNF-n7LlzVPlNnk6VksSqLM8f_djhpGGBOHz_8Whx8I',
  hyroxRaceCourseMap: LOCAL_IMAGES.courseMap,
  raceArenaAmsterdam:
    'https://lh3.googleusercontent.com/aida/ALJJyrAP0tSBob0j6wxLfCP8A39ovhQEmAQo5qbNyuTqftrZIS0U_0eozolL0TZyhitY8NQRTPaEw4WC3wmqKTu72p3BVFN6hU_McZIchMZ8M7lH3-uUafRu9CJwUHFdVU15_c1AnLe9QqsCDNw1dYnzSqQmTOxD2vgIIARXO9l4DVmkJ5hgSe-mx72N6N1gwx_AtqYNJqzhwpdgIB_V_FbjFEWdutBXZqUfJP0kVQcR17PwbsT1Vakx1haww9K0THo',
  athleteAvatarAhmet: LOCAL_IMAGES.avatarAhmet,
  coachAvatarCan:
    'https://lh3.googleusercontent.com/aida/ALJJyrC_358s3_qvIJG4NgQuL4lsYvuQw5neZBVe2dMoEAIJyVKWo9Xpma0aG55JmDSyt6DNpNmnzILPSxexcRgJczW3QrQicqFg_E2mfRQ4Or_6vjwbeWw-XT-Gl7FbNk_Nd_rh1uhE9lGsjWvhQ2dWw_IPUWBgu2EbviP5A1oOygxs2DN2YEdCAanXAWA7SxNUpXwdCFn2gAT2E3BM4C2DcPfXWhY2kz5T4Ox5BW7Um84QoQuRy_fVOeTr9lU',
} as const;

export const IMAGES = {
  athleteAhmet: LOCAL_IMAGES.avatarAhmet,
  athleteZeynep: LOCAL_IMAGES.avatarZeynep,
  coachCan: HYROX_IMAGES.coachAvatarCan,
  heroGym: HYROX_IMAGES.hyroxHeroGym,
  stationSkiergRow: LOCAL_IMAGES.skiergRow,
  stationSledPush: LOCAL_IMAGES.sledPush,
  stationSledPull: HYROX_IMAGES.stationSledPull,
  stationBurpee: HYROX_IMAGES.stationBurpeeBroadJump,
  stationFarmers: HYROX_IMAGES.stationFarmersCarry,
  stationSandbag: HYROX_IMAGES.stationSandbagLunges,
  stationWallBall: LOCAL_IMAGES.wallBall,
  stationRoxzone: HYROX_IMAGES.stationRoxzoneRun,
  spotifyCover:
    'https://lh3.googleusercontent.com/aida/ALJJyrBRP-E6WvCnoV_O69IRGpUVvA4zUdHol1qvct92yYUfbYNkDGoc2qdkj9QZoH8DlPxHuSkVubc3m3NVGCW3R9NvmCZb_bVELQRz0l14MBbaWobsedXQpcWAkna_09-anUnDsblHFqB4xS6PKuDll4y_e6pn1qceRCPQC6M7_l4NFVvaFZV76_sqcTIZJ7ifhQiePOtRMnwZe9nUxvailVD3T3xfJOzLrOfM0ZftwtPoGf2_NOWEmwOxi13ciAs',
  formFeedbackLunges:
    'https://lh3.googleusercontent.com/aida/ALJJyrCH320wrz8AMtdoH1IOorimw-Zuv9x31hKez6j_y2CGckqfJYsfg5RLRadEGsfGRh7ze5a0QgwoTaQUFf7-mtxXxrvaZWb7h5yZMnihJeJsEbVhe_Z6gTEt3ypMq4hBwPcQeao4EuPGJ9LkQ-58MhEtYExSy2TpPBHAIpTcUYlfW-T5PzeYz672iqS5vFhqhQsXXAhRXtkPD0PpM8t2-DeLhSUZGVQC9gSDrQY0lNzJ2PrxhQwOE6Adql9bL6XC',
} as const;
