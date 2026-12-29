"use client";
import { useSelector } from "react-redux";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, ConfigProvider, Empty, Grid, Input, List, Modal, Skeleton, Table, Tag, Tooltip, Typography, theme as antdTheme } from "antd";
import axios from "axios";
import ReloadButton from "@/components/common/reloadbuttion";
// import "./UserTable.css";

const { Text, Link } = Typography;
const LOGINS_URL = "/api/activities/usersloglist";
const HISTORY_STEP = 10; // history cards shown at a time
const BOTTOM_GAP = 8; // space left under the table; raise it if your page has a footer
const DESKTOP_MIN_HEIGHT = 475; // table height on desktop; increase for a taller table

// "29/12/2026, 3:10:57 pm" -> sortable number
function toTime(value) {
    const m = /(\d+)\/(\d+)\/(\d+), (\d+):(\d+):(\d+)\s*(am|pm)/i.exec(value || "");
    if (!m) return 0;
    const hour = (Number(m[4]) % 12) + (m[7].toLowerCase() === "pm" ? 12 : 0);
    return Date.UTC(m[3], m[2] - 1, m[1], hour, m[5], m[6]);
}

const hasCoords = (l) => Number.isFinite(Number(l?.lat ?? NaN)) && Number.isFinite(Number(l?.lon ?? NaN));
const join = (parts) => [...new Set(parts.filter(Boolean))].join(", ");

// "name, street, locality, district" and "city, state, country - zip"
const exactPlace = (l) => join([l?.name, l?.street, l?.locality, l?.district]);
const area = (l) =>
    [join([l?.city, l?.regionName, l?.country]), l?.zip].filter(Boolean).join(" - ");
const cityState = (l) => join([l?.city, l?.regionName]) || "Unknown";

// Compact sizing. darkAlgorithm also themes the popups (filters, page size, tooltips)
const sizes = {
    token: { fontSize: 13 },
    components: { Table: { cellPaddingBlock: 8, cellPaddingInline: 12 } },
};
const themes = {
    light: { ...sizes, algorithm: antdTheme.defaultAlgorithm },
    dark: { ...sizes, algorithm: antdTheme.darkAlgorithm },
};

// "Chrome 159 on Windows" instead of the long user agent
function browserName(ua = "") {
    const match = ua.match(/(Edg|OPR|Firefox|CriOS|Chrome)\/(\d+)/) || ua.match(/Version\/(\d+).*(Safari)/);
    if (!match) return ua ? "Other browser" : "Unknown";
    const safari = match[2] === "Safari";
    const names = { Edg: "Edge", OPR: "Opera", CriOS: "Chrome" };
    const browser = safari ? `Safari ${match[1]}` : `${names[match[1]] || match[1]} ${match[2]}`;
    const os = ["Windows", "Android", "iPhone", "iPad", "Mac", "Linux"].find((n) => ua.includes(n));
    return os ? `${browser} on ${os}` : browser;
}

const compareText = (get) => (a, b) => (get(a) || "").localeCompare(get(b) || "");
const filtersFor = (rows, get) =>
    [...new Set(rows.map((r) => get(r) || "Unknown"))].sort().map((v) => ({ text: v, value: v }));

// Full address as one flowing paragraph, so rows stay short
function LocationCell({ record, onViewMap }) {
    const l = record.location;
    const address = [join([l?.name, l?.street, l?.locality, l?.district]), area(l)].filter(Boolean).join(", ");
    if (!address && !hasCoords(l)) return "Unknown";

    const accuracy = Number(l.accuracy ?? NaN);

    return (
        <div className="address wrap">
            <Text>{address || "Address unavailable"}</Text>
            {hasCoords(l) && (
                <span className="meta">
                    <Text type="secondary" copyable={{ text: `${l.lat}, ${l.lon}` }}>
                        {Number(l.lat).toFixed(5)}, {Number(l.lon).toFixed(5)}
                    </Text>
                    {Number.isFinite(accuracy) && (
                        <Tag color={accuracy <= 100 ? "green" : "orange"}>± {Math.round(accuracy)} m</Tag>
                    )}
                    <Button type="link" size="small" onClick={() => onViewMap(record)}>View map</Button>
                </span>
            )}
        </div>
    );
}

function MapModal({ record, theme, onClose }) {
    const l = record?.location;
    if (!record || !hasCoords(l)) return null;

    const lat = Number(l.lat);
    const lon = Number(l.lon);
    const d = 0.003; // zoom: about 300 m on each side
    const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d},${lat - d},${lon + d},${lat + d}&layer=mapnik&marker=${lat},${lon}`;

    return (
        <Modal open footer={null} centered rootClassName={`login-history-modal ${theme}`} width="min(720px, 95vw)" onCancel={onClose}
            title={`${record.name} · ${record.timestamp}`}>
            {/* pointerEvents "none" turns off zooming and dragging */}
            <iframe title="Login location" src={src} tabIndex={-1} scrolling="no"
                className="login-map" />
            <p>{join([exactPlace(l), area(l)]) || "Address unavailable"}</p>
            <Link href={`https://www.google.com/maps?q=${lat},${lon}`} target="_blank" rel="noopener noreferrer">
                Open in Google Maps
            </Link>
        </Modal>
    );
}

// History cards wrap to fit the available width
function History({ items, onViewMap }) {
    const [count, setCount] = useState(HISTORY_STEP);
    return (
        <div className="history-grid">
            {items.slice(0, count).map((activity) => (
                <Card key={activity.key} size="small" title={activity.timestamp}>
                    <div className="stack wrap">
                        <LocationCell record={activity} onViewMap={onViewMap} />
                        <Text><Text type="secondary">IP: </Text>{activity.ip || "Unknown"}</Text>
                        <Tooltip title={activity.userAgent}>
                            <Text type="secondary">
                                {activity.device?.type || "Unknown"} · {browserName(activity.userAgent)}
                            </Text>
                        </Tooltip>
                    </div>
                </Card>
            ))}
            {items.length > count && (
                <Button onClick={() => setCount(count + HISTORY_STEP)}>Show more ({items.length - count})</Button>
            )}
        </div>
    );
}

// Phone layout: one card per user instead of a wide table
function MobileUser({ user, items, onViewMap }) {
    const [open, setOpen] = useState(false);
    return (
        <Card size="small" className="user-card">
            <div className="stack wrap">
                <Text strong>{user.name}</Text>
                <Text type="secondary">{user.timestamp} IST · {user.device?.type || "Unknown"}</Text>
                <LocationCell record={user} onViewMap={onViewMap} />
                <Button type="link" size="small" className="history-toggle" onClick={() => setOpen(!open)}>
                    {open ? "Hide history" : `Show history (${items.length})`}
                </Button>
                {open && <History items={items} onViewMap={onViewMap} />}
            </div>
        </Card>
    );
}

const UserTable = () => {
    const screens = Grid.useBreakpoint();
    const isMobile = screens.md === false;
    const theme = useSelector((state) => state.theme.mode) === "dark" ? "dark" : "light";
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [mapRecord, setMapRecord] = useState(null);
    const [search, setSearch] = useState("");
    const [openRows, setOpenRows] = useState([]);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);
    const [box, setBox] = useState(null); // the element around the table
    const [space, setSpace] = useState(400); // screen space below the search bar

    // Measure the space left on screen, so the list can scroll inside it
    useEffect(() => {
        if (!box) return;
        const fit = () => setSpace(Math.max(240, window.innerHeight - box.getBoundingClientRect().top - BOTTOM_GAP));
        fit();
        window.addEventListener("resize", fit);
        return () => window.removeEventListener("resize", fit);
    }, [box]);

    const fetchUsersData = useCallback(async (signal) => {
        setLoading(true);
        setError(false);
        try {
            const response = await axios.get(LOGINS_URL, { signal, timeout: 15000 });
            const list = response.data?.data;
            if (!Array.isArray(list)) throw new Error("response.data.data is not a list");
            setData(list);
            setLoading(false);
        } catch (err) {
            if (axios.isCancel(err)) return; // the page was closed
            console.error("Error fetching login history:", err.response?.status, err.message);
            setError(true);
            setLoading(false);
        }
    }, []);

    // Fetch once on mount, and cancel if the page is left
    useEffect(() => {
        const controller = new AbortController();
        fetchUsersData(controller.signal);
        return () => controller.abort();
    }, [fetchUsersData]);

    // Parse each timestamp once, then group: newest login first for every user
    const { users, history } = useMemo(() => {
        const rows = data
            .map((item, i) => ({
                ...item,
                key: item._id ?? `${item.name}-${i}`,
                time: toTime(item.timestamp),
            }))
            .sort((a, b) => b.time - a.time);

        const byName = new Map();
        for (const row of rows) {
            if (!byName.has(row.name)) byName.set(row.name, []);
            byName.get(row.name).push(row);
        }
        return { users: [...byName.values()].map((list) => list[0]), history: byName };
    }, [data]);

    const columns = useMemo(() => [
        {
            title: "Name",
            dataIndex: "name",
            width: 200,
            className: "wrap",
            sorter: compareText((r) => r.name),
            filters: filtersFor(users, (r) => r.name),
            filterSearch: true,
            onFilter: (value, r) => (r.name || "Unknown") === value,
        },
        {
            title: "Last login (IST)",
            dataIndex: "timestamp",
            width: 170,
            sorter: (a, b) => a.time - b.time,
            defaultSortOrder: "descend",
        },
        {
            title: "Last location",
            key: "location",
            className: "wrap",
            render: (_, record) => <LocationCell record={record} onViewMap={setMapRecord} />,
            sorter: compareText((r) => cityState(r.location)),
            filters: filtersFor(users, (r) => cityState(r.location)),
            filterSearch: true,
            onFilter: (value, r) => cityState(r.location) === value,
        },
        {
            title: "IP address",
            dataIndex: "ip",
            width: 150,
            className: "wrap",
            sorter: compareText((r) => r.ip),
            render: (ip, r) => (
                <div className="stack">
                    <Text>{ip || "Unknown"}</Text>
                    <Text type="secondary">{r.location?.isp}</Text>
                </div>
            ),
        },
        {
            title: "Device",
            key: "device",
            width: 110,
            sorter: compareText((r) => r.device?.type),
            filters: filtersFor(users, (r) => r.device?.type),
            onFilter: (value, r) => (r.device?.type || "Unknown") === value,
            render: (_, r) => r.device?.type || "Unknown",
        },
    ], [users]);

    const visibleUsers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return term ? users.filter((u) => (u.name || "").toLowerCase().includes(term)) : users;
    }, [users, search]);

    if (loading) {
        return (
            <div className="login-history-loading">
                <Skeleton active paragraph={{ rows: 10 }} />
            </div>
        );
    }

    if (error) {
        return (
            <Alert type="error" showIcon message="Couldn't load login history"
                action={<Button onClick={() => fetchUsersData()}>Try again</Button>} />
        );
    }

    const empty = (
        <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={search ? "No matching user" : "No login records found"}
        />
    );

    const pagination = {
        current: page,
        pageSize,
        total: visibleUsers.length,
        showSizeChanger: true,
        pageSizeOptions: [10, 20, 50],
        showTotal: (total, [from, to]) => `${from}-${to} of ${total} users`,
        onChange: (nextPage, size) => {
            setPage(size === pageSize ? nextPage : 1);
            setPageSize(size);
        },
    };

    return (
        <ConfigProvider theme={themes[theme]}>
            <div className={`login-history ${theme}`}>
                <div className="toolbar">
                    <Input.Search
                        allowClear
                        placeholder="Search by name or email"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="search"
                    />
                    <Button onClick={() => fetchUsersData()} className="refresh">Refresh</Button>
                </div>

                {/* if the screen is shorter than the table, this box scrolls, so pagination stays reachable */}
                <div ref={setBox} className="table-box"
                    style={{ maxHeight: space, "--table-body-height": `${Math.max(DESKTOP_MIN_HEIGHT, space) - 96}px` }}>
                    {isMobile ? (
                        <div className="mobile-list" style={{ height: space }}>
                            <List
                                dataSource={visibleUsers}
                                rowKey="name"
                                locale={{ emptyText: empty }}
                                pagination={{ ...pagination, size: "small" }}
                                renderItem={(user) => (
                                    <MobileUser key={user.name} user={user} items={history.get(user.name)}
                                        onViewMap={setMapRecord} />
                                )}
                            />
                        </div>
                    ) : (
                        <Table
                            size="small"
                            columns={columns}
                            dataSource={visibleUsers}
                            rowKey="name"
                            tableLayout="fixed"
                            // 96px = table header + pagination bar
                            scroll={{ x: 1200, y: Math.max(DESKTOP_MIN_HEIGHT, space) - 96 }}
                            pagination={pagination}
                            locale={{ emptyText: empty }}
                            expandable={{
                                expandedRowKeys: openRows,
                                onExpandedRowsChange: (keys) => setOpenRows([...keys]),
                                // closed rows are not rendered, which saves memory
                                expandedRowRender: (user) =>
                                    openRows.includes(user.name) && (
                                        <History items={history.get(user.name)} onViewMap={setMapRecord} />
                                    ),
                            }}
                        />
                    )}
                </div>
                <MapModal record={mapRecord} theme={theme} onClose={() => setMapRecord(null)} />
            </div>
        </ConfigProvider>
    );
};

export default UserTable;