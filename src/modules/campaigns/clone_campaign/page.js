"use client";

import { useEffect, useState } from "react";
import { Modal, Collapse, Form, Button, Tooltip, Select, Switch, Spin, message, DatePicker } from "antd";
import { PlusOutlined, DeleteOutlined, RightOutlined } from "@ant-design/icons";
import { FaRegClone } from "react-icons/fa";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import CampaignLevel from "@/components/campaigns/campaignlevel";
import AdSetLevel from "@/components/campaigns/adsetlevel";
import ReportCategoryTreeSelect from "@/components/campaigns/reportcategorytreeselect";
// import CampaignTemplates from "@/components/campaigns/campaigntemplates";
import moment from "moment-timezone";
// import { dayjs } from "dayjs";
import dayjs from "dayjs";
import { Description } from "@mui/icons-material";

const formatContinent = value => value.replace(/[_-]+/g, " ").replace(/^./, c => c.toUpperCase());

const createInitialAdset = () => ({
    id: uuidv4(),
    AdsetName: "",
    action_source: "",
    optimization_goal: "",
    custom_event_type: "",
    billing_event: "",
    DailyAdd_amount: 0,
    DatePicker: undefined,
    DatePickerEnd: undefined,
    bid_amount: 0,
    timezone_type: "ADVERTISER",
    countries: [],
    Min_Age: "18",
    minAgeEnabled: true,
    Max_Age: "65",
    Gender: "0",
    adSchedulingEnabled: false,
    selectedScheduleCells: {},
    ad_schedule: [],
    Language: [6],
    placements: "manual",
    platforms: [],
    positions: [],
    device_platforms: [],
    page_id: [],
    pixel_id: [],
    isDynamicCreative: false
});

const cloneValue = value => {
    if (Array.isArray(value)) {
        return value.map(cloneValue);
    }

    if (
        value &&
        typeof value === "object" &&
        Object.getPrototypeOf(value) === Object.prototype
    ) {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                cloneValue(item)
            ])
        );
    }

    return value;
};

const CloneCampaignDrawer = ({
    visible,
    onClose,
    changeRRefrst,
    accountis = [],
    network,
    theme,
    userData,
    auth,
    username,
    networksWithStatus,
    userdetails,
    identifier
}) => {
    const [budgetType, setBudgetType] = useState("daily");
    const [loading, setLoading] = useState(false);
    const [isModalOpenToCreate, setIsModalOpenToCreate] = useState(false);
    const [formValues, setFormValues] = useState([]);
    const [validationErrors, setValidationErrors] = useState([]);
    const [campaignSchedulingEnabled, setCampaignSchedulingEnabled] = useState(false);
    const [continents, setContinents] = useState([]);
    const [localesdata, setlocalesdata] = useState([]);
    const [adsetConfig, setAdsetConfig] = useState({});
    const [campaignSchema, setCampaignSchema] = useState([]);
    const [adsetSchema, setAdsetSchema] = useState([]);
    const [imageHashArray, setImageHashArray] = useState([]);
    const [pixel_id_list, setPixel_id_list] = useState([]);
    const [page_id_list, setPage_id_list] = useState([]);
    const [pageidList, setPageIdList] = useState([]);
    const [pixelIdList, setPixelIdList] = useState([]);
    const [messageApi, contextHolder] = message.useMessage();
    const [popupInputs, setPopupInputs] = useState({
        input1: "",
        input2: "",
        reportCat: ""
    });
    const [errors, setErrors] = useState({
        input1: "",
        input2: "",
        reportCat: ""
    });
    const [reportCategories, setReportCategories] = useState([]);
    const [draftsData, setDraftsData] = useState({});
    const [geo, setGeos] = useState("Geo");
    const [pixel, setPixels] = useState("Pixel");
    const [page, setPages] = useState("Page");

    const [selectedTemplate, setSelectedTemplate] = useState(null);

    const [form] = Form.useForm();

    const adSchedulingToShowCampaign = campaignSchedulingEnabled;

    const handleCampaignSchedulingChange = checked => {
        setCampaignSchedulingEnabled(checked);
        form.setFieldValue("adSchedulingToShowCampaign", checked);
    };

    const handleDrawerClose = () => {
        setCampaignSchedulingEnabled(false);
        form.resetFields();
        setBudgetType("daily");
        setPages("Page");
        setPixels("Pixel");
        setGeos("Geo")
        onClose();
    };

    const convertAdScheduleToSelectedCells = (schedule = []) => {
        const selectedCells = {};

        schedule.forEach(slot => {
            const startHour = slot.start_minute / 60;
            const endHour = slot.end_minute / 60;

            slot.days.forEach(facebookDay => {
                const uiDay = (Number(facebookDay) + 6) % 7;

                for (let hour = startHour; hour < endHour; hour++) {
                    selectedCells[`${uiDay}-${hour}`] = true;
                }
            });
        });

        return selectedCells;
    };

    const normalizeList = value => {
        if (Array.isArray(value)) return value;
        if (value === undefined || value === null || value === "") return [];
        return [value];
    };

    const getSelectedPositionObjects = (selected, allPositionOptions) => {
        const selectedValues = new Set(
            normalizeList(selected).map(position =>
                String(
                    typeof position === "object"
                        ? position?.value
                        : position
                )
            )
        );

        return allPositionOptions.filter(position =>
            selectedValues.has(String(position.value))
        );
    };

    const getTheCampaignDetailsAlongWithContinentsAndAccountDetails =
        async () => {
            setLoading(true);
            try {
                const response = await axios.get(
                    `/api/campaigns/campaign/clone?account=${accountis.join(",")}&id=${identifier}`
                );

                const newCountriesFormat = Object.entries(
                    response?.data?.geos || {}
                ).map(([continent, countries]) => ({
                    title: formatContinent(continent),
                    label: formatContinent(continent),
                    value: continent,
                    key: continent,
                    children: (Array.isArray(countries) ? countries : []).map(
                        country => ({
                            title: country.label,
                            label: country.label,
                            value: country.value,
                            key: country.key || country.value
                        })
                    )
                }));

                const networkData =
                    response?.data?.data?.filter(
                        item => item.Network === network
                    ) || [];

                setImageHashArray(networkData);
                setContinents(newCountriesFormat);
                setReportCategories(response?.data?.categories || []);
                // setDraftsData(response?.data?.drafts || []);
                setlocalesdata(response?.data?.localesdata || [])
                setAdsetConfig(response?.data?.adsetConfig || {})
                setSelectedTemplate(response?.data?.campaigndata || {})
                // setCampaignSchema(
                //     response?.data?.campaign
                //         ? JSON.parse(response.data.campaign)
                //         : []
                // );
                // setAdsetSchema(response?.data?.adset || [])

                const getIdLists = (key) => {
                    const list = networkData.flatMap((item) => {
                        const id = item[key];
                        if (id == null || id === "") return [];

                        const account = String(item.accountNumber);

                        if (typeof id === "object" && !Array.isArray(id)) {
                            return Object.entries(id).map(([label, value]) => ({
                                value: `${account} - ${value}`,
                                label: `${account} - ${label} - ${value}`,
                                accountNumber: account,
                                itemLabel: String(label),
                            }));
                        }

                        const itemLabel = key === "pageID"
                            ? String(item.pageName ?? item.page_name ?? id)
                            : String(id);

                        return [{
                            value: `${account} - ${id}`,
                            label: key === "pageID"
                                ? `${account} - ${itemLabel} - ${id}`
                                : `${account} - ${id}`,
                            accountNumber: account,
                            itemLabel,
                        }];
                    });

                    const defaultsByAccount = {};

                    list.forEach((option) => {
                        const account = option.accountNumber;

                        if (!defaultsByAccount[account]) {
                            defaultsByAccount[account] = option;
                        }

                        if (option.itemLabel.toLowerCase().includes("universal")) {
                            defaultsByAccount[account] = option;
                        }
                    });

                    return {
                        options: list.map(({ accountNumber, itemLabel, ...option }) => option),
                        values: list.map(({ value }) => value).filter(Boolean),
                        defaults: Object.values(defaultsByAccount).map(({ value }) => value),
                    };
                };

                const pixelData = getIdLists("pixelID");
                const pageData = getIdLists("pageID");

                setPixel_id_list(pixelData.options);
                setPage_id_list(pageData.options);

                setPixelIdList(pixelData.defaults);
                setPageIdList(pageData.defaults);
            } catch (error) {
                console.error(
                    "Error fetching campaign details:",
                    error
                );
            }
            finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        if (!visible) return;
        if (visible && accountis.length > 0) {
            getTheCampaignDetailsAlongWithContinentsAndAccountDetails();
        }
        form.setFieldValue("Account_Number", [...accountis]);
    }, [visible, accountis, network, form]);

    useEffect(() => {
        if (selectedTemplate) {
            const { Category, geo, page, pixel, camapaignlevel, Account_Number } = selectedTemplate;
            // First update campaign-level form values
            const categoryObject = reportCategories.find(item => item.name === Category);
            if (camapaignlevel) {
                form.setFieldsValue({
                    ...camapaignlevel,
                    // ...(camapaignlevel.Special_categories && { countries: camapaignlevel.Special_categories_countries || [] }),
                    ...(camapaignlevel.Special_categories !== "NONE" && {
                        countries: Array.isArray(camapaignlevel.Special_categories_countries)
                            ? camapaignlevel.Special_categories_countries
                            : ["US"]
                    }),
                    ...(camapaignlevel.Special_categories === "NONE" ? { Special_categories: ["NONE"] } : { Special_categories: camapaignlevel.Special_categories }),
                    ...(camapaignlevel.Daily_amount && { Daily_amount: (camapaignlevel.Daily_amount / 100) }),
                    // ...(camapaignlevel.is_day_parting_enabled_campign && { adSchedulingToShowCampaign: camapaignlevel.is_day_parting_enabled_campign }),
                    Name: `${camapaignlevel.Name}_Copy`,
                    Account_Number: [Account_Number],
                    id: uuidv4(),
                });

                if (camapaignlevel.Budget_type) {
                    setBudgetType(camapaignlevel.Budget_type);
                }
                if (camapaignlevel.is_day_parting_enabled_campign) {
                    setCampaignSchedulingEnabled(camapaignlevel.is_day_parting_enabled_campign);
                }
            }
            const adsets = Object.entries(selectedTemplate)
                .filter(([key]) => key.startsWith("adsetlevel_"))
                .map(([key, adsetLevel]) => {
                    const isDynamicCreative = adsetLevel.is_dynamic_creative;
                    const addLevel = adsetLevel.addlevel;
                    const ads = isDynamicCreative ? [{
                        id: uuidv4(),
                        AddName: addLevel[0].AddName,
                        page_id: [`${Account_Number} - ${addLevel[0].page_id}`],
                        message: addLevel[0].message,
                        primaryText: addLevel[0].message,
                        messages: addLevel[0].message,
                        headline: addLevel[0].headline,
                        Description: addLevel[0].Description,
                        descriptions: addLevel[0].Description,
                        description: addLevel[0].Description,
                        mediaSource: "creatives",
                        accountSettings: {
                            [Account_Number]: {
                                Caption: addLevel[0].Caption,
                                displayLink: addLevel[0].Caption,
                                caption: addLevel[0].Caption,
                                Website_URL: addLevel[0].Website_URL,
                                websiteUrl: addLevel[0].Website_URL
                            }
                        },
                        filename: addLevel[0].filename.map((item, index) => ({
                            uid: `creative-${Date.now()}-${index}`,
                            name: item.filename.split("/").filter(Boolean).pop(),
                            url: item.filename,
                        })),
                        Website_URL: addLevel[0].Website_URL,
                        Caption: addLevel[0].Caption,

                        // Caption: addLevel[]
                    }] : addLevel.map((item, index) => ({
                        id: uuidv4(),
                        AddName: item.AddName,
                        AdName: item.AddName,
                        page_id: [`${Account_Number} - ${item.page_id}`],
                        filename: {
                            uid: `creative-${Date.now()}-${index}`,
                            name: item.filename.split("/").filter(Boolean).pop(),
                            url: item.filename,
                        },
                        mediaSource: "creatives",
                        message: item.message,
                        primaryText: item.message,
                        messages: item.message,
                        headline: item.headline,
                        Description: item.Description,
                        descriptions: item.Description,
                        description: item.Description,
                        accountSettings: {
                            [Account_Number]: {
                                Caption: item.Caption,
                                displayLink: item.Caption,
                                caption: item.Caption,
                                Website_URL: item.Website_URL,
                                websiteUrl: item.Website_URL
                            }
                        },
                        Website_URL: item.Website_URL,
                        Caption: item.Caption,

                    }));
                    const adSchedule = Array.isArray(adsetLevel.adschedule)
                        ? adsetLevel.adschedule
                        : [];

                    const selectedScheduleCells =
                        convertAdScheduleToSelectedCells(adSchedule);

                    const selectedPositions = getSelectedPositionObjects(adsetLevel?.position || [], adsetConfig?.allPositionOptions);
                    const startDate = dayjs();
                    return ({
                        id: uuidv4(),
                        isDynamicCreative: adsetLevel.is_dynamic_creative ? adsetLevel.is_dynamic_creative : false,
                        AdsetName: `${adsetLevel.AdsetName}_Copy` || "",
                        action_source: adsetLevel.action_source || "",
                        optimization_goal: adsetLevel.optimization_goal || "",
                        custom_event_type: adsetLevel.custom_event_type || "",
                        billing_event: adsetLevel.billing_event || "",
                        DailyAdd_amount: adsetLevel.Daily_amount ? (adsetLevel.Daily_amount / 100) : 0,
                        bid_amount: adsetLevel.bid_amount ? (adsetLevel.bid_amount / 100) : 0,
                        // countries: adsetLevel.countries || [],
                        DatePicker: startDate,
                        DatePickerEnd: startDate.add(30, 'day').endOf('day'),
                        countries: Array.isArray(adsetLevel.countries)
                            ? adsetLevel.countries
                            : adsetLevel.countries
                                ? [adsetLevel.countries]
                                : [],
                        Min_Age: adsetLevel.Min_Age || "18",
                        minAgeEnabled: adsetLevel.minAgeToggle ? adsetLevel.minAgeToggle : false,
                        Max_Age: adsetLevel.Max_Age || "65",
                        Gender: adsetLevel.Gender || "0",
                        Language: adsetLevel.locales || [6],
                        placements: adsetLevel.placements || "manual",
                        platforms: adsetLevel.publisher_platforms || [],
                        positions: adsetLevel.position || [],
                        device_platforms: adsetLevel.device_platforms || [],
                        pixel_id: adsetLevel.pixel_id ? [`${Account_Number} - ${adsetLevel.pixel_id}`] : [],
                        Beneficiary: {
                            [Account_Number]: adsetLevel.beneficiary ? adsetLevel.beneficiary : ""
                        },
                        Payer: {
                            [Account_Number]: adsetLevel.payer ? adsetLevel.payer : "",
                        },
                        showBeneficiaryPayer: adsetLevel.beneficiary ? true : false,
                        // ...(camapaignlevel.is_day_parting_enabled_campign && { ad_schedule: adsetLevel.adschedule }),
                        // ...(adsetLevel.is_day_parting_enabled && { adSchedulingEnabled: adsetLevel.is_day_parting_enabled, ad_schedule: adsetLevel.adschedule }),
                        adSchedulingEnabled: Boolean(
                            adsetLevel.is_day_parting_enabled
                        ),
                        selectedPositions: selectedPositions ? selectedPositions : [],

                        ad_schedule: Array.isArray(adsetLevel.adschedule)
                            ? [...adsetLevel.adschedule]
                            : [],
                        timezone_type:
                            (Array.isArray(adsetLevel.adschedule) && adsetLevel.adschedule[0]?.timezone_type)
                            || "ADVERTISER",
                        selectedScheduleCells: selectedScheduleCells || {},
                        selectedAccount: Account_Number,
                        ads: ads
                    })
                });

            form.setFieldValue("adsets", adsets);
            if (geo) setGeos(geo);
            if (page) setPages(page);
            if (pixel) setPixels(pixel);
            if (categoryObject) {
                form.setFieldsValue({
                    reportCat: categoryObject?.categoryId,
                });
            } else {
                const newObject = {
                    accountNumber: Account_Number,
                    categoryId: uuidv4(),
                    name: Category
                }
                setReportCategories(prev => [newObject, ...prev]);
                form.setFieldsValue({
                    reportCat: newObject?.categoryId,
                });
            }
        }
    }, [selectedTemplate]);

    const customRequest = async (
        campaign_name,
        singleaccount,
        data,
        index,
        onSuccess,
        onError,
        id
    ) => {
        const sleep = ms =>
            new Promise(resolve => setTimeout(resolve, ms));

        const retryApi = async (
            apiCall,
            retries = 3,
            delay = 2000
        ) => {
            let lastError;

            for (let attempt = 0; attempt < retries; attempt++) {
                try {
                    return await apiCall();
                } catch (error) {
                    lastError = error;

                    if (attempt < retries - 1) {
                        await sleep(delay);
                    }
                }
            }

            throw lastError;
        };

        const getFileMetadata = file => ({
            ...(file?.uid != null && { uid: file.uid }),
            ...(file?.key != null && { key: file.key }),
            ...(file?.name != null && { name: file.name }),
            ...(file?.type != null && { type: file.type }),
            ...(file?.size != null && { size: file.size }),
            ...(file?.lastModified != null && {
                lastModified: file.lastModified,
            }),
        });

        const getFileType = (file, blob) => {
            const type = file?.type || blob?.type;

            if (
                type &&
                type !== "application/octet-stream"
            ) {
                return type;
            }

            const name = [
                file?.name,
                file?.filename,
                file?.url,
                file?.key,
            ].filter(Boolean).join(" ");

            if (/\.(png|jpe?g|gif|webp|avif|bmp)(?:[?#].*)?$/i.test(name)) {
                return "image/*";
            }

            if (/\.(mp4|mov|avi|webm|m4v|mkv)(?:[?#].*)?$/i.test(name)) {
                return "video/*";
            }

            return "";
        };

        try {
            const accountData = imageHashArray.find(
                item =>
                    String(item.accountNumber) ===
                    String(singleaccount)
            );

            if (!accountData?.launchingToken) {
                throw new Error(
                    `Launching token not found for account ${singleaccount}`
                );
            }

            const {
                launchingToken: token,
                accountNumber: account,
                username = "default-user",
            } = accountData;

            // const authToken = localStorage.getItem("token");

            // if (!authToken) {
            //     throw new Error("Authentication token not found");
            // }

            // const uploadEndpoint =
            //     "https://app.com/creatives/userfiles/uploaduserfiles";

            const getAuthHeaders = () => ({
                // Authorization: authToken,
                username,
            });

            const createS3Folder = async folderPath => {
                // const response = await fetch(uploadEndpoint, {
                //     method: "POST",
                //     headers: {
                //         ...getAuthHeaders(),
                //         "x-folder": `${folderPath.replace(/\/+$/, "")}/`,
                //         "x-action": "create-folder",
                //     },
                // });

                const response = await axios.post("/api/campaigns/s3", null, {
                    headers: {
                        ...getAuthHeaders(),
                        "x-folder": `${folderPath.replace(/\/+$/, "")}/`,
                        "x-action": "create-folder",
                    },
                });

                if (response.status < 200 || response.status >= 300) {
                    throw new Error(
                        `S3 folder creation failed (${response.status})`
                    );
                }
            };

            const uploadFileToS3 = async (
                fileBlob,
                fileName,
                folderPath
            ) => {
                if (!fileBlob) {
                    throw new Error(
                        `Missing file data: ${fileName}`
                    );
                }

                const formData = new FormData();

                formData.append("file", fileBlob, fileName);
                formData.append(
                    "filename",
                    `${folderPath}/${fileName}`
                );

                // const response = await fetch(uploadEndpoint, {
                //     method: "POST",
                //     headers: getAuthHeaders(),
                //     body: formData,
                // });

                const response = await axios.post("/api/campaigns/s3", formData, { headers: getAuthHeaders() });

                // const result = await response.json().catch(() => null);
                const result = response?.data ?? null;

                if (!result?.imageUrl) {
                    throw new Error(
                        result?.message || "S3 upload failed"
                    );
                }

                return result.imageUrl;
            };

            const getVideoThumbnail = async videoid => {
                await sleep(9000);

                for (let attempt = 0; attempt < 3; attempt++) {
                    try {
                        // const response = await axios.get(
                        //     `https://graph.facebook.com/v23.0/${videoid}`,
                        //     {
                        //         params: {
                        //             access_token: token,
                        //             fields: "thumbnails",
                        //         },
                        //         timeout: 120000,
                        //     }
                        // );
                        // const response = await axios.get(
                        //     "/api/facebook/video/thumbnails",
                        //     {
                        //         params: { videoid },
                        //         timeout: 120000,
                        //     }
                        // );

                        // const data = response.data;

                        // const thumbnails =
                        //     response?.data?.thumbnails?.data || [];

                        const response = await axios.get(
                            "/api/campaigns/facebook/thumbnails",
                            {
                                params: {
                                    videoid,
                                    token,
                                },
                                timeout: 120000,
                            }
                        );

                        const thumbnails = response.data?.thumbnails?.data ?? [];

                        return (
                            thumbnails.find(
                                item => item?.is_preferred && item?.uri
                            )?.uri ||
                            thumbnails.find(item => item?.uri)?.uri ||
                            ""
                        );
                    } catch (error) {
                        console.error(
                            `Thumbnail attempt ${attempt + 1}/3 failed:`,
                            error?.response?.data || error?.message
                        );

                        if (attempt < 2) {
                            await sleep(3000);
                        }
                    }
                }

                return "";
            };

            const processSingleFile = async (
                file,
                fileIndex,
                folderPath
            ) => {
                const metadata = getFileMetadata(file);

                let fileBlob;
                let s3FileUrl = "";

                let fileName =
                    file?.name ||
                    file?.filename?.split("/").pop() ||
                    "media";

                const adName =
                    `${account}_${data?.AddName || "Ad"}_${fileIndex + 1}`;

                try {
                    /*
                     * 1. Read the original media.
                     * Existing S3 media is downloaded and uploaded again
                     * to the new campaign-specific S3 path.
                     */
                    const existingUrl =
                        file?.url ||
                        file?.s3Url ||
                        (
                            typeof file?.filename === "string" &&
                                /^https?:\/\//i.test(file.filename)
                                ? file.filename
                                : ""
                        );

                    // if (existingUrl) {
                    //     const fileUrl = new URL(
                    //         "https://app.vyaktimetrics.com/creatives/userfiles/s3"
                    //     );

                    //     fileUrl.searchParams.set(
                    //         "s3Url",
                    //         existingUrl
                    //     );

                    //     const response = await retryApi(async () => {
                    //         const result = await fetch(fileUrl, {
                    //             headers: {
                    //                 Authorization: authToken,
                    //             },
                    //         });

                    //         if (!result.ok) {
                    //             throw new Error(
                    //                 `Failed to fetch S3 file (${result.status})`
                    //             );
                    //         }

                    //         return result;
                    //     });

                    //     fileBlob = await response.blob();
                    // } 
                    if (existingUrl) {
                        const response = await retryApi(async () => {
                            const result = await fetch(
                                `/api/campaigns/s3-file?url=${encodeURIComponent(existingUrl)}`
                            );

                            if (!result.ok) {
                                throw new Error(`Failed to fetch S3 file (${result.status})`);
                            }

                            return result;
                        });

                        fileBlob = await response.blob();
                    }
                    else {
                        const originalFile = file?.originFileObj;

                        if (
                            typeof Blob !== "undefined" &&
                            originalFile instanceof Blob
                        ) {
                            fileBlob = originalFile;
                        } else if (
                            typeof Blob !== "undefined" &&
                            file instanceof Blob
                        ) {
                            fileBlob = file;
                        } else {
                            throw new Error(
                                `Unable to read media: ${fileName}`
                            );
                        }
                    }

                    if (!fileBlob) {
                        throw new Error(
                            `Unable to read media: ${fileName}`
                        );
                    }

                    const fileType = getFileType(file, fileBlob);

                    const isImage = fileType.startsWith("image/");
                    const isVideo = fileType.startsWith("video/");

                    if (!isImage && !isVideo) {
                        throw new Error(
                            `Unsupported media type: ${fileName}`
                        );
                    }

                    /*
                     * 2. Always upload to a new S3 path.
                     */
                    fileName = `blob_${uuidv4()}_${fileName}`;

                    console.log(`[${adName}] Uploading to S3...`);

                    s3FileUrl = await retryApi(
                        () =>
                            uploadFileToS3(
                                fileBlob,
                                fileName,
                                folderPath
                            ),
                        3,
                        2000
                    );

                    /*
                     * 3. Upload media to Facebook.
                     */
                    if (isImage) {
                        console.log(
                            `[${adName}] Generating image hash...`
                        );

                        const fbResponse = await retryApi(async () => {
                            const formData = new FormData();

                            formData.append(
                                "file",
                                fileBlob,
                                fileName
                            );

                            formData.append(
                                "access_token",
                                token
                            );

                            return await axios.post(
                                "/api/campaigns/facebook/image",
                                formData,
                                {
                                    params: { account },
                                    timeout: 120000,
                                }
                            );
                            // axios.post(
                            //     `https://graph.facebook.com/v23.0/act_${account}/adimages`,
                            //     formData,
                            //     { timeout: 120000 }
                            // );
                            // axios.post("/api/facebook/image", {params: {account: account}}, formData)
                        }, 3, 3000);

                        const imag_hash =
                            Object.values(
                                fbResponse?.data?.images || {}
                            )[0]?.hash;

                        if (!imag_hash) {
                            throw new Error(
                                "Facebook image hash not returned"
                            );
                        }

                        onSuccess?.("ok", fbResponse);

                        return {
                            ...metadata,
                            success: true,
                            filename: s3FileUrl,
                            imag_hash,
                        };
                    }

                    console.log(
                        `[${adName}] Generating video ID...`
                    );

                    const formData = new FormData();

                    formData.append("file", fileBlob, fileName);
                    formData.append("access_token", token);

                    const fbResponse = await axios.post(
                        "/api/campaigns/facebook/video",
                        formData,
                        {
                            params: { account },
                            timeout: 300000,
                        }
                    );
                    // (
                    //     `https://graph.facebook.com/v23.0/act_${account}/advideos`,
                    //     formData,
                    //     { timeout: 300000 }
                    // );



                    const videoid = fbResponse?.data?.id;

                    if (!videoid) {
                        throw new Error(
                            "Facebook video ID not returned"
                        );
                    }

                    console.log(
                        `[${adName}] Waiting for thumbnail...`
                    );

                    const thambnailurl =
                        await getVideoThumbnail(videoid);

                    onSuccess?.("ok", fbResponse);

                    return {
                        ...metadata,
                        success: true,
                        filename: s3FileUrl,
                        videoid,
                        thambnailurl,
                    };
                } catch (error) {
                    console.error(
                        "Media processing failed:",
                        error?.response?.data ||
                        error?.message ||
                        error
                    );

                    const errorMessage =
                        error?.response?.data?.error?.message ||
                        error?.message ||
                        "Media upload failed";

                    onError?.("error", error);

                    return {
                        ...metadata,
                        success: false,
                        filename: s3FileUrl,
                        facebookUploadFailed: true,
                        error: errorMessage,
                    };
                }
            };

            /*
             * Extract media from your actual adset structure:
             * data.ads[].filename
             *
             * Each filename may be a File object, an upload object,
             * or an array of upload objects.
             */
            const files = (Array.isArray(data?.ads) ? data.ads : [])
                .flatMap(ad => {
                    const filename = ad?.filename;

                    if (Array.isArray(filename)) {
                        return filename.filter(Boolean);
                    }

                    return filename ? [filename] : [];
                });

            if (!files.length) {
                console.warn(
                    "No media found in data.ads[].filename",
                    data?.ads
                );

                return [];
            }

            const folderPath =
                `${network}/${account}/${campaign_name || "Drafts"}`;

            await createS3Folder(folderPath);

            /*
             * Keep results in the same order as selected media.
             */
            const results = new Array(files.length);

            const processChunk = async (start, end) => {
                const chunk = files.slice(start, end);

                const settled = await Promise.allSettled(
                    chunk.map((file, chunkIndex) =>
                        processSingleFile(
                            file,
                            start + chunkIndex,
                            folderPath
                        )
                    )
                );

                settled.forEach((result, chunkIndex) => {
                    const resultIndex = start + chunkIndex;

                    results[resultIndex] =
                        result.status === "fulfilled"
                            ? result.value
                            : {
                                ...getFileMetadata(chunk[chunkIndex]),
                                success: false,
                                filename: "",
                                facebookUploadFailed: true,
                                error:
                                    result.reason?.message ||
                                    "Media processing failed",
                            };
                });
            };

            // Process in small batches to limit concurrent API requests.
            for (let start = 0; start < files.length; start += 3) {
                await processChunk(
                    start,
                    Math.min(start + 3, files.length)
                );
            }

            console.log("Final uploaded media results:", results);

            return results;
        } catch (error) {
            console.error(
                "customRequest failed:",
                error?.response?.data ||
                error?.message ||
                error
            );

            onError?.("error", error);

            return [];
        }
    };

    function extractValuesByPartialLabel(dataArray, labelName) {
        const searchLabel = String(labelName ?? "").toLowerCase();

        return (Array.isArray(dataArray) ? dataArray : [])
            .filter((item) =>
                String(item?.label ?? "").toLowerCase().includes(searchLabel)
            )
            .map((item) => {
                const key = String(item?.value ?? "");

                if (key.includes("story_")) return "story";
                if (key.includes("profile_feed-") || key.includes("profile_feed_")) return "profile_feed";

                return item.value;
            });
    }

    // const buildAddLevelData = ({
    //     adset,
    //     account,
    //     page_id,
    //     imagesHashArray = [],
    //     isDynamicCreative = false,
    // }) => {
    //     const mediaItems = Array.isArray(imagesHashArray)
    //         ? imagesHashArray
    //         : imagesHashArray &&
    //             typeof imagesHashArray === "object"
    //             ? [imagesHashArray]
    //             : [];

    //     if (!mediaItems.length) return [];

    //     const getAccountValue = field =>
    //         adset?.[account]?.[field];

    //     const hasFailedUpload = media =>
    //         media?.facebookUploadFailed === true ||
    //         (!media?.imag_hash && !media?.videoid);

    //     const getImageHashes = mediaItems
    //         .filter(media => media?.imag_hash)
    //         .map(media => media.imag_hash);

    //     const getVideos = mediaItems
    //         .filter(media => media?.videoid)
    //         .map(media => ({
    //             video_id: media.videoid,
    //             thumbnail_url: media?.thambnailurl || "",
    //         }));

    //     const hasFailedMedia = mediaItems.some(hasFailedUpload);

    //     const baseAdData = {
    //         page_id,
    //         Caption: getAccountValue("Caption"),
    //         Website_URL: getAccountValue("Website_URL"),
    //         displayLink: getAccountValue("displayLink"),
    //         call_to_action_types: ["LEARN_MORE"],
    //     };

    //     // Dynamic creative: exactly ONE ad with multiple filename objects.
    //     if (isDynamicCreative) {
    //         const filename = mediaItems.map(media => ({
    //             // Preserve the original Upload file metadata.
    //             ...(media?.uid != null
    //                 ? { uid: media.uid }
    //                 : {}),

    //             ...(media?.key != null
    //                 ? { key: media.key }
    //                 : {}),

    //             ...(media?.lastModified != null
    //                 ? { lastModified: media.lastModified }
    //                 : {}),

    //             ...(media?.name != null
    //                 ? { name: media.name }
    //                 : {}),

    //             ...(media?.type != null
    //                 ? { type: media.type }
    //                 : {}),

    //             ...(media?.size != null
    //                 ? { size: media.size }
    //                 : {}),

    //             filename: media?.filename || "",

    //             ...(media?.imag_hash
    //                 ? { imag_hash: media.imag_hash }
    //                 : {}),

    //             ...(media?.videoid
    //                 ? {
    //                     video_id: media.videoid,
    //                     thumbnailurl: media?.thambnailurl || "",
    //                 }
    //                 : {}),

    //             ...(hasFailedUpload(media)
    //                 ? {
    //                     facebookUploadFailed: true,
    //                     error:
    //                         media?.error ||
    //                         "Facebook media upload failed",
    //                 }
    //                 : {}),
    //         }));

    //         return [
    //             {
    //                 id: uuidv4(),
    //                 AddName: String(adset?.AddName ?? ""),

    //                 // One ad; multiple media objects.
    //                 filename,

    //                 imag_hash: mediaItems.map(
    //                     media => media?.imag_hash ?? null
    //                 ),

    //                 images: getImageHashes,
    //                 videos: getVideos,

    //                 message: adset?.messages,
    //                 headline: adset?.headlines,
    //                 Description: adset?.descriptions,

    //                 ad_formats: [
    //                     ...(getImageHashes.length
    //                         ? ["SINGLE_IMAGE"]
    //                         : []),

    //                     ...(getVideos.length
    //                         ? ["SINGLE_VIDEO"]
    //                         : []),
    //                 ],

    //                 ...(hasFailedMedia
    //                     ? { facebookUploadFailed: true }
    //                     : {}),

    //                 ...baseAdData,
    //             },
    //         ];
    //     }

    //     // Normal creative: one ad for each media object.
    //     return mediaItems.map((media, index) => {
    //         const adData = {
    //             id: uuidv4(),

    //             AddName:
    //                 `${String(adset?.AddName ?? "")}_${index + 1}`,

    //             filename: media?.filename || "",

    //             message: adset?.message,
    //             headline: adset?.headline,
    //             Description: adset?.Description,

    //             ...baseAdData,
    //         };

    //         if (media?.imag_hash) {
    //             return {
    //                 ...adData,
    //                 imag_hash: media.imag_hash,

    //                 ...(media?.facebookUploadFailed
    //                     ? {
    //                         facebookUploadFailed: true,
    //                         uploadError:
    //                             media?.error ||
    //                             "Facebook image upload failed",
    //                     }
    //                     : {}),
    //             };
    //         }

    //         if (media?.videoid) {
    //             return {
    //                 ...adData,
    //                 videoid: media.videoid,
    //                 thambnailurl: media?.thambnailurl || "",

    //                 ...(media?.facebookUploadFailed
    //                     ? {
    //                         facebookUploadFailed: true,
    //                         uploadError:
    //                             media?.error ||
    //                             "Facebook video upload failed",
    //                     }
    //                     : {}),
    //             };
    //         }

    //         return {
    //             ...adData,
    //             facebookUploadFailed: true,
    //             uploadError:
    //                 media?.error ||
    //                 "Facebook media upload failed",
    //         };
    //     });
    // };



    const buildAddLevelData = ({
        adset,
        account,
        page_id,
        imagesHashArray = [],
        isDynamicCreative = false,
    }) => {
        const mediaItems = Array.isArray(imagesHashArray)
            ? imagesHashArray
            : [];

        const getTheImages = mediaItems
            .filter(media => media?.imag_hash)
            .map(media => media.imag_hash);

        const getTheVideos = mediaItems
            .filter(media => media?.videoid)
            .map(media => ({
                video_id: media.videoid,
                thumbnail_url: media?.thambnailurl || "",
            }));

        const accountSettings =
            adset?.[account] ||
            adset?.accountSettings?.[account] ||
            {};

        const getAdFields = (ad, index) => ({
            id: uuidv4(),
            AddName: `${String(
                ad?.AddName ?? adset?.AddName ?? "Ad"
            )}${isDynamicCreative ? "" : `_${index + 1}`}`,
            page_id,
            message: ad?.primaryText ?? ad?.messages ?? ad?.message ?? adset?.message,
            headline: ad?.headlines ?? ad?.headline ?? adset?.headline,
            Description:
                ad?.descriptions ??
                ad?.Description ??
                ad?.description ??
                adset?.Description,
            Caption: accountSettings?.Caption ?? ad?.Caption,
            Website_URL: accountSettings?.Website_URL ?? ad?.Website_URL,
        });

        // Dynamic creative: one ad containing all uploaded media.
        if (isDynamicCreative) {
            const sourceAd = adset?.ads?.[0] || {};

            return [
                {
                    ...getAdFields(
                        {
                            // ...adset,
                            ...sourceAd,
                            AddName: adset?.AdName,
                        },
                        0
                    ),

                    filename: mediaItems.map(media =>
                        media?.imag_hash
                            ? {
                                filename: media.filename || "",
                                imag_hash: media.imag_hash,
                            }
                            : {
                                filename: media?.filename || "",
                                video_id: media?.videoid,
                                thumbnailurl:
                                    media?.thambnailurl || "",
                                ...(media?.facebookUploadFailed
                                    ? { facebookUploadFailed: true }
                                    : {}),
                            }
                    ),

                    imag_hash: mediaItems.map(
                        media => media?.imag_hash
                    ),

                    images: getTheImages,
                    videos: getTheVideos,

                    call_to_action_types: ["LEARN_MORE"],

                    ad_formats: [
                        ...(getTheImages.length
                            ? ["SINGLE_IMAGE"]
                            : []),
                        ...(getTheVideos.length
                            ? ["SINGLE_VIDEO"]
                            : []),
                    ],

                    ...(mediaItems.some(
                        media =>
                            media?.facebookUploadFailed ||
                            (!media?.imag_hash && !media?.videoid)
                    )
                        ? { facebookUploadFailed: true }
                        : {}),
                },
            ];
        }

        // Normal creative: one output ad per uploaded media item.
        return mediaItems.map((media, index) => {
            const sourceAd = Array.isArray(adset?.ads)
                ? adset.ads[index] || {}
                : {};

            // console.log(sourceAd, index);

            const adFields = getAdFields(
                {
                    // ...adset,
                    ...sourceAd,
                    AddName: sourceAd?.AdName,
                },
                index
            );

            if (media?.imag_hash) {
                return {
                    ...adFields,
                    filename: media.filename || "",
                    imag_hash: media.imag_hash,
                    ...(media?.facebookUploadFailed
                        ? { facebookUploadFailed: true }
                        : {}),
                };
            }

            if (media?.videoid) {
                return {
                    ...adFields,
                    filename: media.filename || "",
                    videoid: media.videoid,
                    thambnailurl: media?.thambnailurl || "",
                    ...(media?.facebookUploadFailed
                        ? { facebookUploadFailed: true }
                        : {}),
                };
            }

            return {
                ...adFields,
                filename: media?.filename || "",
                facebookUploadFailed: true,
            };
        });
    };



    const onSuccess = (status, response) => {
        console.log("Media upload successful:", response);
    };

    const onError = (status, error) => {
        console.error("Media upload failed:", error);
    };

    const MultipleAdsetsFetching = async (values) => {
        // console.log(values);
        const category = reportCategories.find(item => item.categoryId === values.reportCat);
        const multipleAccounts = values.Account_Number;
        const multipleAccountsData = [];
        for (const account of multipleAccounts) {
            const newImageHash = imageHashArray.find(item => item.accountNumber === account);
            const list_of_pixel_id = values.adsets[0].pixel_id;
            const list_of_page_id = values.adsets[0].ads[0].page_id;

            const matchedPageIds = list_of_page_id.filter(item => item.includes(account)).map(item => item.split("-")[1]?.trim());

            const matchedPixelIds = list_of_pixel_id.filter(item => item.includes(account)).map(item => item.split("-")[1]?.trim());

            const page_ids = page === "Pages" ? matchedPageIds : matchedPageIds.length > 0 ? [matchedPageIds[0]] : [];

            const pixel_ids = pixel === "Pixels" ? matchedPixelIds : matchedPixelIds.length > 0 ? [matchedPixelIds[0]] : [];
            // console.log(page_ids)

            // console.log(pixel_ids, page_ids);
            for (const page_id of page_ids) {
                for (const pixel_id of pixel_ids) {
                    if (geo == "Geos") {
                        const multipleGeoData = values.adsets[0].countries;
                        for (const country of multipleGeoData) {
                            let AllAdsetsData = {
                                campaign_name: values.Name,
                                Account_Number: account,
                                Approval: "PENDING_APPROVAL",
                                fbstatus: "No-Live",
                                Category: category?.name,
                                ISTDate: moment().tz("Asia/Kolkata").format("DD-MM-YYYY"),
                                camapaignlevel: {
                                    createdby: username,
                                    Name: values.Name,
                                    Objectives: values.Objectives,
                                    Special_categories: Array.isArray(values?.Special_categories) &&
                                        values.Special_categories.includes("NONE")
                                        ? "NONE"
                                        : values.Special_categories,
                                    ...(
                                        Array.isArray(values?.Special_categories) &&
                                            !values.Special_categories.includes("NONE")
                                            ? { Special_categories_countries: values.countries }
                                            : {}
                                    ),
                                    Bid_strategy: values.Bid_strategy,
                                    Budget_type: budgetType,
                                    ...(budgetType === "lifetime" && values.adSchedulingToShowCampaign && {
                                        is_day_parting_enabled_campign: true,
                                        pacing_type: ["day_parting"]
                                    }),
                                    Daily_amount: Math.round(parseFloat(values.Daily_amount) * 100),
                                    Status: "PAUSED",
                                    access_token: newImageHash.launchingToken,
                                    createdDate: moment().tz(newImageHash.timeZone).format("YYYY-MM-DD"),
                                },
                            };

                            for (let i = 0; i < values.adsets.length; i++) {
                                let AdsetsData = {};
                                const imagesHashArray = await customRequest(
                                    values.Name,
                                    account,
                                    values.adsets[i],
                                    i,
                                    onSuccess,
                                    onError,
                                    values.adsets[i].id
                                );

                                const addLevelData = buildAddLevelData({
                                    adset: values.adsets[i],
                                    account,
                                    page_id,
                                    imagesHashArray,
                                    isDynamicCreative: Boolean(
                                        values.adsets[i]?.isDynamicCreative
                                    ),
                                });

                                // console.log("Uploaded media:", imagesHashArray);
                                // console.log("Final addLevel:", addLevelData);
                                AdsetsData[`adsetlevel_${i + 1}`] = {
                                    id: values.adsets[i].id,
                                    AdsetName: values.adsets[i].AdsetName,
                                    Budget_type: budgetType,
                                    Daily_amount: values.adsets[i].DailyAdd_amount
                                        ? Math.round(parseFloat(values.adsets[i].DailyAdd_amount) * 100)
                                        : "",
                                    optimization_goal: values.adsets[i].optimization_goal,
                                    billing_event: values.adsets[i].billing_event,
                                    start_time: moment(values.adsets[i].DatePicker.$d)
                                        .tz(newImageHash.timeZone)
                                        .format("YYYY-MM-DDTHH:mm:ssZ"), //values.adsets[i].DatePicker.$d
                                    ...(values.adsets[i].DatePickerEnd && budgetType === "lifetime"
                                        ? {
                                            end_time: moment(values.adsets[i].DatePickerEnd.$d)
                                                .tz(newImageHash.timeZone)
                                                .format("YYYY-MM-DDTHH:mm:ssZ"),
                                        }
                                        : {}),
                                    ...(values.adsets[i].isDynamicCreative
                                        ? {
                                            is_dynamic_creative: true
                                        }
                                        : {}),
                                    action_source: values.adsets[i].action_source,
                                    custom_event_type: values.adsets[i].custom_event_type,
                                    pixel_id: pixel_id,
                                    ...(values.adsets[i].isDynamicCreative
                                        ? {
                                            is_dynamic_creative: true
                                        }
                                        : {}),
                                    bid_amount: values.adsets[i].bid_amount
                                        ? Math.round(Number(values.adsets[i].bid_amount) * 100)
                                        : 0,
                                    countries: [String(country)],
                                    Min_Age: values.adsets[i].Min_Age,
                                    minAgeToggle: values.adsets[i].minAgeEnabled ?? true,
                                    Max_Age: values.adsets[i].Max_Age,
                                    Gender: parseInt(values.adsets[i].Gender),
                                    locales: values.adsets[i].Language,
                                    ...(
                                        adSchedulingToShowCampaign
                                            ? {
                                                adschedule: values.adsets[i].ad_schedule || [],
                                            }
                                            :
                                            values.adsets[i].adSchedulingEnabled
                                                ? {
                                                    is_day_parting_enabled: true,
                                                    pacing_type: ["day_parting"],
                                                    adschedule: values.adsets[i].ad_schedule || [],
                                                }
                                                : {}
                                    ),
                                    placements: values.adsets[i].placements,
                                    ...(values.adsets[i].placements !== "Advance" && {
                                        publisher_platforms: values.adsets[i].platforms,
                                        Facebook_positions:
                                            extractValuesByPartialLabel(
                                                values.adsets[i].selectedPositions,
                                                "Facebook"
                                            ) || [],
                                        instagram_positions:
                                            extractValuesByPartialLabel(
                                                values.adsets[i].selectedPositions,
                                                "Instagram"
                                            ) || [],
                                        audience_network_positions:
                                            extractValuesByPartialLabel(
                                                values.adsets[i].selectedPositions,
                                                "Audience"
                                            ) || [],
                                        messenger_positions:
                                            extractValuesByPartialLabel(
                                                values.adsets[i].selectedPositions,
                                                "Messenger"
                                            ) || [],
                                        position: values.adsets[i].positions,
                                        device_platforms: values.adsets[i].device_platforms,
                                    }),
                                    ...(values.adsets[i].Beneficiary
                                        ? { beneficiary: values.adsets[i].Beneficiary[account].trim() }
                                        : {}),
                                    ...(values.adsets[i].Beneficiary
                                        ? values.adsets[i].Payer ? { payer: values.adsets[i].Payer[account].trim() } : { payer: values.adsets[i].Beneficiary[account].trim() }
                                        : {}),
                                    buying_type: "AUCTION",
                                    addlevel: addLevelData,
                                };
                                AllAdsetsData = { ...AllAdsetsData, ...AdsetsData };
                            }
                            multipleAccountsData.push(AllAdsetsData);
                        }
                    }
                    else {
                        let AllAdsetsData = {
                            campaign_name: values.Name,
                            Account_Number: account,
                            Approval: "PENDING_APPROVAL",
                            fbstatus: "No-Live",
                            Category: category?.name,
                            ISTDate: moment().tz("Asia/Kolkata").format("DD-MM-YYYY"),
                            camapaignlevel: {
                                createdby: username,
                                Name: values.Name,
                                Objectives: values.Objectives,
                                Special_categories: Array.isArray(values?.Special_categories) &&
                                    values.Special_categories.includes("NONE")
                                    ? "NONE"
                                    : values.Special_categories,
                                ...(
                                    Array.isArray(values?.Special_categories) &&
                                        !values.Special_categories.includes("NONE")
                                        ? { Special_categories_countries: values.countries }
                                        : {}
                                ),
                                Bid_strategy: values.Bid_strategy,
                                Budget_type: budgetType,
                                ...(budgetType === "lifetime" && values.adSchedulingToShowCampaign && {
                                    is_day_parting_enabled_campign: true,
                                    pacing_type: ["day_parting"]
                                }),
                                Daily_amount: Math.round(parseFloat(values.Daily_amount) * 100),
                                Status: "PAUSED",
                                access_token: newImageHash.launchingToken,
                                createdDate: moment().tz(newImageHash.timeZone).format("YYYY-MM-DD"),
                            },
                        };
                        for (let i = 0; i < values.adsets.length; i++) {
                            let AdsetsData = {};
                            const imagesHashArray = await customRequest(
                                values.Name,
                                account,
                                values.adsets[i],
                                i,
                                onSuccess,
                                onError,
                                values.adsets[i].id
                            );

                            const addLevelData = buildAddLevelData({
                                adset: values.adsets[i],
                                account,
                                page_id,
                                imagesHashArray,
                                isDynamicCreative: Boolean(
                                    values.adsets[i]?.isDynamicCreative
                                ),
                            });

                            // console.log("Uploaded media:", imagesHashArray);
                            // console.log("Final addLevel:", addLevelData);
                            AdsetsData[`adsetlevel_${i + 1}`] = {
                                id: values.adsets[i].id,
                                AdsetName: values.adsets[i].AdsetName,
                                Budget_type: budgetType,
                                Daily_amount: values.adsets[i].DailyAdd_amount
                                    ? Math.round(parseFloat(values.adsets[i].DailyAdd_amount) * 100)
                                    : "",
                                optimization_goal: values.adsets[i].optimization_goal,
                                billing_event: values.adsets[i].billing_event,
                                start_time: moment(values.adsets[i].DatePicker.$d)
                                    .tz(newImageHash.timeZone)
                                    .format("YYYY-MM-DDTHH:mm:ssZ"), //values.adsets[i].DatePicker.$d
                                ...(values.adsets[i].DatePickerEnd && budgetType === "lifetime"
                                    ? {
                                        end_time: moment(values.adsets[i].DatePickerEnd.$d)
                                            .tz(newImageHash.timeZone)
                                            .format("YYYY-MM-DDTHH:mm:ssZ"),
                                    }
                                    : {}),
                                ...(values.adsets[i].isDynamicCreative
                                    ? {
                                        is_dynamic_creative: true
                                    }
                                    : {}),
                                action_source: values.adsets[i].action_source,
                                custom_event_type: values.adsets[i].custom_event_type,
                                pixel_id: pixel_id,
                                ...(values.adsets[i].isDynamicCreative
                                    ? {
                                        is_dynamic_creative: true
                                    }
                                    : {}),
                                bid_amount: values.adsets[i].bid_amount
                                    ? Math.round(Number(values.adsets[i].bid_amount) * 100)
                                    : 0,
                                countries: values.adsets[i].countries,
                                Min_Age: values.adsets[i].Min_Age,
                                minAgeToggle: values.adsets[i].minAgeEnabled ?? true,
                                Max_Age: values.adsets[i].Max_Age,
                                Gender: parseInt(values.adsets[i].Gender),
                                locales: values.adsets[i].Language,
                                ...(
                                    adSchedulingToShowCampaign
                                        ? {
                                            adschedule: values.adsets[i].ad_schedule || [],
                                        }
                                        :
                                        values.adsets[i].adSchedulingEnabled
                                            ? {
                                                is_day_parting_enabled: true,
                                                pacing_type: ["day_parting"],
                                                adschedule: values.adsets[i].ad_schedule || [],
                                            }
                                            : {}
                                ),
                                placements: values.adsets[i].placements,
                                ...(values.adsets[i].placements !== "Advance" && {
                                    publisher_platforms: values.adsets[i].platforms,
                                    Facebook_positions:
                                        extractValuesByPartialLabel(
                                            values.adsets[i].selectedPositions,
                                            "Facebook"
                                        ) || [],
                                    instagram_positions:
                                        extractValuesByPartialLabel(
                                            values.adsets[i].selectedPositions,
                                            "Instagram"
                                        ) || [],
                                    audience_network_positions:
                                        extractValuesByPartialLabel(
                                            values.adsets[i].selectedPositions,
                                            "Audience"
                                        ) || [],
                                    messenger_positions:
                                        extractValuesByPartialLabel(
                                            values.adsets[i].selectedPositions,
                                            "Messenger"
                                        ) || [],
                                    position: values.adsets[i].positions,
                                    device_platforms: values.adsets[i].device_platforms,
                                }),
                                ...(values.adsets[i].Beneficiary
                                    ? { beneficiary: values.adsets[i].Beneficiary[account].trim() }
                                    : {}),
                                ...(values.adsets[i].Beneficiary
                                    ? values.adsets[i].Payer ? { payer: values.adsets[i].Payer[account].trim() } : { payer: values.adsets[i].Beneficiary[account].trim() }
                                    : {}),
                                buying_type: "AUCTION",
                                addlevel: addLevelData,
                            };
                            AllAdsetsData = { ...AllAdsetsData, ...AdsetsData };
                        }
                        multipleAccountsData.push(AllAdsetsData);
                    }
                }
            }
        }

        return multipleAccountsData;

    }


    const handleFinishFailed = ({ errorFields = [] }) => {
        setValidationErrors(
            errorFields.flatMap(({ name, errors }) =>
                errors.map(message => ({
                    field: name.map(String).join("."),
                    message,
                }))
            )
        );
    };

    const handleOk = async () => {
        setIsModalOpenToCreate(false)
        setLoading(true);
        const campaignData = await MultipleAdsetsFetching(formValues);
        try {
            // console.log(campaignData);
            if (campaignData) {
                // console.log("hi");
                for (const campaign of campaignData) {
                    await axios.post("/api/campaigns/create/createcampaign", { ...campaign })
                }
                setCampaignSchedulingEnabled(false);
                form.resetFields();
                setBudgetType("daily");
                setPages("Page");
                setPixels("Pixel");
                setGeos("Geo")
                onClose();
            }
            changeRRefrst();

        }
        catch (error) {
            console.error("Error during campaign creation:", error);
            messageApi.error("An error occurred while creating the campaign.");
        } finally {
            setLoading(false); // Stop the spinner after the process is complete
        }
    }


    const handleSubmit = async () => {
        // setLoading(true);
        setValidationErrors([]);

        try {
            await form.validateFields();

            const values = form.getFieldsValue(true);
            setIsModalOpenToCreate(true);
            setFormValues(values);

        } catch (error) {
            if (error?.errorFields?.length) {
                setValidationErrors(
                    error.errorFields.flatMap(field =>
                        field.errors.map(message => ({
                            field: field.name.join("."),
                            message,
                        }))
                    )
                );
            } else {
                console.error("Campaign validation failed:", error);
            }
        }
        // finally {
        //     setLoading(false);
        // }
    };

    const initialValues = {
        Account_Number: [],
        Name: "",
        Daily_amount: 0,
        adSchedulingToShowCampaign: false,
        Objectives: undefined,
        Special_categories: ["NONE"],
        countries: [],
        Bid_strategy: "LOWEST_COST_WITHOUT_CAP",
        adsets: [createInitialAdset()]
    };

    const getCurrentAdsets = () => {
        const current = form.getFieldValue("adsets");
        return Array.isArray(current) ? current : [];
    };

    const addAdset = () => {
        form.setFieldValue("adsets", [
            ...getCurrentAdsets(),
            createInitialAdset()
        ]);
    };

    const cloneAdset = adsetId => {
        const currentAdsets = getCurrentAdsets();
        const source = currentAdsets.find(
            adset => String(adset?.id) === String(adsetId)
        );

        if (!source) return;

        const cloned = cloneValue({
            ...source,
            id: uuidv4(),
            minAgeEnabled:
                source.minAgeEnabled ?? Number(source.Min_Age ?? 18) <= 25,
            adSchedulingEnabled: source.adSchedulingEnabled ?? false,
            selectedScheduleCells: source.selectedScheduleCells || {},
            ad_schedule: source.ad_schedule || {}
        });

        form.setFieldValue("adsets", [...currentAdsets, cloned]);
    };

    const deleteAdset = adsetId => {
        const currentAdsets = getCurrentAdsets();

        if (currentAdsets.length <= 1) return;

        form.setFieldValue(
            "adsets",
            currentAdsets.filter(
                adset => String(adset?.id) !== String(adsetId)
            )
        );
    };

    const campaignCollapseItems = [
        {
            key: "campaign-level",
            label: <span style={{ fontSize: 12, color: theme === "dark" ? "white" : null }}>CAMPAIGN LEVEL</span>,
            styles: {
                header: {
                    minHeight: 30,
                    backgroundColor: theme === "dark" ? "#333" : "rgba(237, 241, 238, 0.93)"
                },
                body: {
                    padding: "10px 8px",
                    // marginTop: 10,
                    border: "1px solid #e5e7eb",
                    borderRadius: 10,
                    backgroundColor: theme === "dark" ? "#333" : "white"
                }
            },
            children: (
                <CampaignLevel
                    form={form}
                    accountis={accountis}
                    continents={continents}
                    theme={theme}
                    mode="clone"
                    budgetType={budgetType}
                    campaignSchedulingEnabled={campaignSchedulingEnabled}
                    onCampaignSchedulingChange={handleCampaignSchedulingChange}
                />
            )
        }
    ];


    return (
        <Modal
            title={
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 16,
                        paddingRight: 18,
                        color: theme === "dark" ? "white" : null
                    }}
                >
                    <span>{selectedTemplate ? selectedTemplate.campaign_name : ""}</span>
                </div>
            }
            className={`campaigns-custom-modal ${theme === "dark" ? "campaigns-dark-theme-modal" : ""
                }`}
            open={visible}
            mask={{ closable: false }}
            onCancel={handleDrawerClose}
            footer={null}
            centered
            width="90%"
            styles={{
                container: {
                    backgroundColor: theme === 'dark' ? '#333' : '#fff',
                },
                content: {
                    backgroundColor: theme === 'dark' ? '#333' : '#fff',
                    color: theme === 'dark' ? '#fff' : '#000',
                },
                header: {
                    backgroundColor: theme === 'dark' ? '#333' : '#fff',
                    color: theme === 'dark' ? '#fff' : '#000',
                },
                body: {
                    height: "80vh",
                    overflowY: "auto",
                    backgroundColor: theme === "dark" ? "#333" : "#fff",
                    color: theme === "dark" ? "#fff" : "#000"
                },
                footer: {
                    backgroundColor: theme === 'dark' ? '#333' : '#fff',
                },
                close: {
                    color: theme === 'dark' ? '#fff' : '#000',
                },
            }}
            style={{ borderRadius: 12 }}
        >
            {contextHolder}
            <Spin spinning={loading}>
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={initialValues}
                    onFinish={handleSubmit}
                    onFinishFailed={handleFinishFailed}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            marginBottom: 4,
                            flexWrap: "nowrap",
                            overflowX: "auto",
                            width: "100%",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                flexWrap: "nowrap",
                                flex: "1 0 auto",
                            }}
                        >
                            {/* <CampaignTemplates
                                userData={userData}
                                accounts={accountis}
                                draftsByAccount={draftsData}
                                theme={theme}
                                networksWithStatus={networksWithStatus}
                                onSelectTemplate={(template, action) => {
                                    console.log("Selected template:", template, "Action:", action);
                                    setSelectedTemplate(template);
                                }}
                                userdetails={userdetails}
                            /> */}

                            <Form.Item
                                name="reportCat"
                                style={{ margin: 0, flexShrink: 0 }}
                                rules={[
                                    {
                                        required: true,
                                        message: "Please select a report category.",
                                    },
                                ]}
                            >
                                <ReportCategoryTreeSelect
                                    reportCategories={reportCategories}
                                    theme={theme}
                                    onChange={() => {
                                        if (errors.reportCat) {
                                            setErrors((previous) => ({
                                                ...previous,
                                                reportCat: "",
                                            }));
                                        }
                                    }}
                                />
                            </Form.Item>

                            <Select
                                size="small"
                                placeholder="Budget Type"
                                style={{
                                    width: 122,
                                    fontSize: 12.5,
                                    fontWeight: 450,
                                    height: 24,
                                    flexShrink: 0,
                                    background: theme === "dark" ? "#333" : "#fff", color: theme === "dark" ? "#fff" : "#333",
                                }}
                                className={`${theme === 'dark' ? 'dark-theme' : 'light-theme'} green-border-select margin-bottom-items`}
                                classNames={{
                                    popup: {
                                        root: `${theme === 'dark' ? 'custom-dropdown' : ''} compact-dropdown`
                                    }
                                }}
                                options={[
                                    { label: "Daily Budget", value: "daily" },
                                    { label: "Lifetime Budget", value: "lifetime" },
                                ]}
                                value={budgetType}
                                onChange={(nextBudgetType) => {
                                    const nextType = nextBudgetType || "daily";
                                    setBudgetType(nextType);

                                    if (nextType !== "lifetime") {
                                        handleCampaignSchedulingChange(false);
                                    }
                                }}
                            />
                        </div>

                    </div>
                    <Collapse
                        className="campaigns-collapse"
                        defaultActiveKey={["campaign-level"]}
                        items={campaignCollapseItems}
                        expandIcon={({ isActive }) => (
                            <RightOutlined
                                rotate={isActive ? 90 : 0}
                                style={{ color: theme === "dark" ? "#fff" : "rgba(0, 0, 0, 0.88)" }}
                            />
                        )}
                        style={{ backgroundColor: theme === "dark" ? "#292828" : "rgba(237, 241, 238, 0.93)" }}
                    />

                    <div style={{ marginTop: 12 }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "8px 12px",
                                minHeight: 38,
                                border: "1px solid #d9d9d9",
                                borderRadius: 6,
                                backgroundColor: theme === "dark" ? "#333" : "rgba(237, 241, 238, 0.93)",
                                color: theme === "dark" ? "white" : null
                            }}
                        >
                            <span style={{ fontSize: 12 }}>ADSET LEVEL</span>

                            <Tooltip title="Add ad set">
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<PlusOutlined style={{ color: theme === "dark" ? "white" : null }} />}
                                    onClick={addAdset}
                                />
                            </Tooltip>
                        </div>

                        <Form.Item
                            name="adSchedulingToShowCampaign"
                            valuePropName="checked"
                            hidden
                        >
                            <Switch />
                        </Form.Item>

                        <Form.List name="adsets">
                            {fields => (
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 12,
                                        marginTop: 12
                                    }}
                                >
                                    {fields.map((field, index) => {
                                        const adsetId =
                                            form.getFieldValue([
                                                "adsets",
                                                field.name,
                                                "id"
                                            ]) || field.key;

                                        return (
                                            <Collapse
                                                key={adsetId}
                                                className="campaigns-collapse campaigns-adset-collapse"
                                                defaultActiveKey={[String(adsetId)]}
                                                expandIcon={({ isActive }) => (
                                                    <RightOutlined
                                                        rotate={isActive ? 90 : 0}
                                                        style={{ color: theme === "dark" ? "#fff" : "rgba(0, 0, 0, 0.88)" }}
                                                    />
                                                )}
                                                items={[
                                                    {
                                                        key: String(adsetId),
                                                        label: (
                                                            <span
                                                                style={{
                                                                    fontSize: 12,
                                                                    fontWeight: 600,
                                                                    color: theme === "dark" ? "white" : null
                                                                }}
                                                            >
                                                                {`AD SET ${index + 1}`}
                                                            </span>
                                                        ),
                                                        extra: (
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: 4
                                                                }}
                                                                onClick={event =>
                                                                    event.stopPropagation()
                                                                }
                                                                onMouseDown={event =>
                                                                    event.stopPropagation()
                                                                }
                                                            >
                                                                <span style={{ color: theme === "dark" ? "white" : null }}>
                                                                    Dynamic Creative:
                                                                </span>

                                                                <Form.Item
                                                                    name={[
                                                                        field.name,
                                                                        "isDynamicCreative"
                                                                    ]}
                                                                    valuePropName="checked"
                                                                    noStyle
                                                                >
                                                                    <Switch
                                                                        size="small"
                                                                        onClick={(_, event) =>
                                                                            event?.stopPropagation?.()
                                                                        }
                                                                    />
                                                                </Form.Item>

                                                                <Tooltip title="Clone ad set">
                                                                    <Button
                                                                        type="text"
                                                                        size="small"
                                                                        icon={<FaRegClone style={{ color: theme === "dark" ? "white" : null }} />}
                                                                        onClick={event => {
                                                                            event.stopPropagation();
                                                                            cloneAdset(adsetId);
                                                                        }}
                                                                    />
                                                                </Tooltip>

                                                                <Tooltip
                                                                    title={
                                                                        fields.length <= 1
                                                                            ? "At least one ad set is required"
                                                                            : "Delete ad set"
                                                                    }
                                                                >
                                                                    <Button
                                                                        type="text"
                                                                        danger
                                                                        size="small"
                                                                        disabled={fields.length <= 1}
                                                                        icon={<DeleteOutlined />}
                                                                        onClick={event => {
                                                                            event.stopPropagation();
                                                                            deleteAdset(adsetId);
                                                                        }}
                                                                        style={{ color: "#ff4d4f", opacity: 0.5 }}
                                                                    />
                                                                </Tooltip>
                                                            </div>
                                                        ),
                                                        styles: {
                                                            header: {
                                                                minHeight: 38,
                                                                padding: "8px 12px",
                                                                backgroundColor:
                                                                    theme === "dark" ? "#333" : "rgba(237, 241, 238, 0.93)"
                                                            },
                                                            body: {
                                                                padding: "10px 12px",
                                                                border: "1px solid #e5e7eb",
                                                                borderRadius: 8,
                                                                backgroundColor:
                                                                    theme === "dark" ? "#333" : "white"
                                                            }
                                                        },
                                                        children: (
                                                            <Form.Item
                                                                noStyle
                                                                shouldUpdate={() => true}
                                                            >
                                                                {() => (
                                                                    <AdSetLevel
                                                                        key={form.getFieldValue(["adsets", field.name, "id"])}
                                                                        form={form}
                                                                        adsetId={form.getFieldValue(["adsets", field.name, "id"])}
                                                                        index={field.name}
                                                                        mode="clone"
                                                                        theme={theme}
                                                                        network={network}
                                                                        accountis={accountis}
                                                                        campaignCountries={continents}
                                                                        continents={continents}
                                                                        localesdata={localesdata}
                                                                        adsetConfig={adsetConfig}
                                                                        page_id_list={page_id_list}
                                                                        pixel_id_list={pixel_id_list}
                                                                        pageidList={pageidList}
                                                                        pixelIdList={pixelIdList}
                                                                        budgetType={budgetType}
                                                                        adSchedulingToShowCampaign={
                                                                            adSchedulingToShowCampaign
                                                                        }
                                                                        isDynamicCreative={
                                                                            form.getFieldValue([
                                                                                "adsets",
                                                                                field.name,
                                                                                "isDynamicCreative"
                                                                            ]) ?? false
                                                                        }
                                                                        username={username}
                                                                        auth={auth}
                                                                        userData={userData}
                                                                        selectedAccounts={accountis}
                                                                        multipleGeo={geo}
                                                                        multiplePixel={pixel}
                                                                        multiplePage={page}
                                                                    />
                                                                )}
                                                            </Form.Item>
                                                        )
                                                    }
                                                ]}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </Form.List>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-start",
                            gap: 10,
                            marginTop: 16
                        }}
                    >
                        <Button type="primary" htmlType="submit" style={{ backgroundColor: "#91c25F" }}>
                            Create Campaign
                        </Button>
                        <Button onClick={handleDrawerClose} style={{ border: "1px solid #ff4d4f", color: "#ff4d4f", backgroundColor: "transparent" }}>
                            Close
                        </Button>
                    </div>
                    {validationErrors.length > 0 && (
                        <div
                            style={{
                                marginBottom: 16,
                                padding: 12,
                                border: "1px solid #ff4d4f",
                                borderRadius: 6,
                                background: "#fff2f0",
                                color: "#cf1322",
                            }}
                        >
                            <div style={{ fontWeight: 600, marginBottom: 8 }}>
                                Please fix the following validation errors:
                            </div>

                            <ul style={{ margin: 0, paddingLeft: 20 }}>
                                {validationErrors.map((error, index) => (
                                    <li key={`${error.field}-${index}`}>
                                        <strong>{error.field}:</strong> {error.message}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </Form>
            </Spin>
            <Modal
                title="Confirmation"
                open={isModalOpenToCreate}
                onOk={handleOk}
                onCancel={() => setIsModalOpenToCreate(false)}
                className={`custom-modal ${theme === "dark" ? "dark-theme-modal" : ""
                    }`}
            >
                <p>Are you sure you want to submit?</p>
            </Modal>
        </Modal>
    );
};

export default CloneCampaignDrawer;