"use client";
import { useState, useMemo } from "react";
import { Card, Button, Col, Row, Result, Grid, Popover, Menu, ConfigProvider, theme as antdTheme, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined, DownOutlined } from "@ant-design/icons";
import SearchInput from "@/components/common/searchinput";
import ReusableSelect from "@/components/newuser/select";
import ReloadButton from "@/components/common/reloadbuttion";
import ReusableTable from "@/components/newuser/table";
import ReusableSkeleton from "@/components/newuser/skeleton";
import SubmitButton from "@/components/common/submitbutton";
import axios from "axios";
import Edituseraccesses from "./edituseraccesses";
import Createnewuser from "./createnewuser";
const { useBreakpoint } = Grid;

const ROLES = ["All", "Media_Buyer", "Admin", "Manager", "Special_User", "Revenue_Partner", "Network_Partner"];

// lets "Media_Buyer", "media buyer" and "Media Buyer" match each other
const normalize = (text) => String(text ?? "").toLowerCase().replace(/_/g, " ").trim();

const filterUsers = (users, search, role) => {
    const query = normalize(search);

    return (users || []).filter((user) => {
        const matchesSearch =
            !query || [user.userName, user.email, user.role].some((field) => normalize(field).includes(query));
        const matchesRole = !role || role === "All" || normalize(user.role) === normalize(role);

        return matchesSearch && matchesRole;
    });
};

// Accounts can be plain strings or objects with { id, name }
const getAccountId = (acc) => (typeof acc === "object" ? acc.id : acc);
const getAccountName = (acc) => (typeof acc === "object" ? acc.name : acc);

// networks: { [networkName]: account[] }
const AdAccountsDropdown = ({ networks = {}, theme, onChange }) => {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(null); // { key, label }

    const items = Object.entries(networks).map(([network, accounts]) => ({
        key: network,
        label: network,
        children: [
            // { key: `${network}::all`, label: "All" },
            ...(accounts || []).map((acc) => ({
                key: `${network}::${getAccountId(acc)}`,
                label: getAccountName(acc),
            })),
        ],
    }));

    const handleClick = ({ key }) => {
        const [network, accountId] = key.split("::");
        const accounts = networks[network] || [];
        const account = accounts.find((a) => String(getAccountId(a)) === accountId);

        setSelected({ key, label: `${network} / ${account ? getAccountName(account) : "All"}` });
        setOpen(false);

        onChange?.({
            network,
            accountIds: account ? [getAccountId(account)] : accounts.map(getAccountId),
        });
    };

    return (
        <ConfigProvider
            theme={{
                algorithm: theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            }}
        >
            <Popover
                open={open}
                onOpenChange={setOpen}
                trigger="click"
                placement="bottomLeft"
                arrow={false}
                styles={{ body: { padding: 4 } }}
                content={
                    <Menu
                        mode="inline"
                        items={items}
                        selectedKeys={selected ? [selected.key] : []}
                        onClick={handleClick}
                        style={{ width: 200, maxHeight: 260, overflowY: "auto", borderInlineEnd: "none", fontSize: 12 }}
                    />
                }
            >
                <Button
                    size="small"
                    disabled={!items.length}
                    style={{ width: "100%", fontSize: 12, display: "flex", justifyContent: "space-between" }}
                >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {selected?.label ?? "Network wise accounts"}
                    </span>
                    <DownOutlined style={{ fontSize: 10 }} />
                </Button>
            </Popover>
        </ConfigProvider>
    );
};

const UsersTab = ({ theme, loading, UsersData, getUsersData, AccountsData }) => {
    const screens = useBreakpoint();
    const [createOpen, setCreateOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState(undefined);
    const [editUser, setEditUser] = useState(null);
    const filteredData = useMemo(() => filterUsers(UsersData, search, role), [UsersData, search, role]);
    const tableHeaderCell = () => ({
        style: {
            fontSize: "12px",
            fontWeight: 600,
            padding: "6px 8px",
            lineHeight: "16px",
            whiteSpace: "nowrap",
        },
    });

    const tableBodyCell = () => ({
        style: {
            fontSize: "12px",
            lineHeight: "30px",
            padding: "4px 8px",
        },
    });

    const DeleteUser = async (email) => {
        const apiCall = await axios.delete(`/api/newuser/deleteuser?email=${email}`);
        if (apiCall.status === 200) {
            getUsersData();
        }
    }

    const Userscolumn = [
        {
            title: "User Name",
            dataIndex: "userName",
            key: "userName",
            width: 110,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
            width: 160,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
        },
        {
            title: "Role",
            dataIndex: "role",
            key: "role",
            width: 80,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
        },
        {
            title: "Gender",
            dataIndex: "gender",
            key: "gender",
            width: 40,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
        },
        {
            title: "Ad Accounts",
            dataIndex: "adAccounts",
            key: "adAccounts",
            width: 200,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
            render: (adAccounts, record) => (
                <AdAccountsDropdown
                    networks={adAccounts || {}}
                    theme={theme}
                    onChange={(value) => console.log(record.userName, value)}
                />
            ),
        },
        {
            title: "Action",
            dataIndex: "action",
            key: "action",
            width: 80,
            onHeaderCell: tableHeaderCell,
            onCell: tableBodyCell,
            render: (text, record) => (
                <Row gutter={3} justify="space-around" align="middle" wrap={false}>
                    <Col>
                        <EditOutlined
                            style={{ fontSize: "13px", cursor: "pointer", color: "#91C25F" }}
                            // onClick={() => handleEditAccount(record)}
                            onClick={() => setEditUser(record)}
                        />
                    </Col>
                    {/* <Col>
                        <DeleteOutlined
                            style={{ fontSize: "13px", cursor: "pointer", color: "red" }}
                        // onClick={() => handleEditAccount(record)}
                        />
                    </Col> */}
                    <Col>
                        <Popconfirm
                            title="Delete user"
                            description={<p style={{ fontSize: 13 }}>
                                Are you sure you want to delete <strong>{record.email}</strong> ?
                            </p>}
                            okText="Delete"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                            placement="topRight"
                            classNames={{ root: theme === "dark" ? "dark-newuser-user-popconfirm" : "" }}
                            onConfirm={() => DeleteUser(record.email)}
                        >
                            <DeleteOutlined style={{ fontSize: "13px", cursor: "pointer", color: "red" }} />
                        </Popconfirm>
                    </Col>
                </Row>
            ),
        },
    ];

    return (
        <div>
            <Card size="small" className={theme === 'dark' ? 'dark-theme' : 'light-theme'} styles={{ body: { paddingTop: 4, paddingBottom: 8, backgroundColor: theme === 'dark' ? '#232323' : '#fff' } }} style={{ marginLeft: 7, marginRight: 7 }}>
                <Row gutter={[5, 0]} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Col xs={24} sm={24} md={16} lg={15} xl={18}>
                        <Row gutter={[8, 8]}>
                            {/* SEARCH */}
                            <Col xs={13} sm={12} md={8} lg={6} xl={5}>
                                <span style={{ color: theme === "dark" ? "#aaa" : "#777", display: "block", fontSize: 12 }}>
                                    Search
                                </span>
                                <SearchInput
                                    type="text"
                                    placeholder="Search..."
                                    width="100%"
                                    height={24}
                                    theme={theme}
                                    value={search}
                                    onChange={(e) => setSearch(e?.target ? e.target.value : e ?? "")}
                                />
                            </Col>

                            {/* Role */}
                            <Col xs={11} sm={15} md={8} lg={6} xl={5}>
                                <span style={{ color: theme === "dark" ? "#aaa" : "#777", display: "block", fontSize: 12 }}>
                                    Role
                                </span>
                                <ReusableSelect
                                    value={role}
                                    defaultValue="All"
                                    onChange={(value) => setRole(value)}
                                    options={ROLES.map((item) => ({ key: item, value: item }))}
                                    theme={theme}
                                    width="100%"
                                    size="small"
                                    height="24px"
                                    placeholder="Select Role"
                                />
                            </Col>
                            {!screens.md && !loading && <Col align="center">
                                <span style={{ marginRight: 10, color: theme === "dark" ? "white" : "black", fontSize: 12 }}>
                                    Total.no Of records: {filteredData.length}
                                </span>
                                <ReloadButton
                                    width={26}
                                    height={25}
                                    onClick={getUsersData}
                                // loading={refreshLoading}
                                />
                                <Button style={{ float: "right", border: 'none', backgroundColor: '#91C25F', color: 'black', fontSize: 12, height: 25, width: 80 }}
                                // onClick={() => setDrawerVisible(true)}
                                >
                                    Create User
                                </Button>
                            </Col>}
                        </Row>
                    </Col>

                    {screens.md && !loading && <Col style={{ marginTop: '2%' }}>
                        <span style={{ marginRight: 10, color: theme === "dark" ? "white" : "black", fontSize: 12 }}>
                            Total.no Of records: {filteredData.length}
                        </span>
                        <ReloadButton
                            width={26}
                            height={25}
                            onClick={getUsersData}
                        // loading={refreshLoading}
                        />
                        <Button
                            style={{
                                float: "right",
                                border: 'none',
                                backgroundColor: '#91C25F',
                                color: 'black',
                                fontSize: 12,
                                height: 25,
                                width: 80
                            }}
                            onClick={() => setCreateOpen(true)}
                        >
                            Create User
                        </Button>
                    </Col>}
                </Row>
            </Card>
            <div style={{ padding: "10px", marginTop: "-10px" }}>
                {loading ? (
                    <div style={{ padding: "20px" }}>
                        <ReusableSkeleton active rows={10} />
                    </div>
                ) : UsersData?.length > 0 ? (
                    <ReusableTable
                        dataSource={filteredData}
                        columns={Userscolumn}
                        scroll={{ x: "max-content", y: "calc(87vh - 200px)" }}
                        theme={theme}
                    />
                ) : (
                    <Result
                        status="404"
                        className={theme === "dark" ? "dark-theme" : "light-theme"}
                        title="No Users Data Available"
                        subTitle="Sorry, this page contains no data."
                    // extra={
                    //     <SubmitButton
                    //         text="Add New Account"
                    //     />
                    // }
                    />
                )}
            </div>
            <Edituseraccesses
                visible={!!editUser}
                editeddata={editUser}
                onClose={() => setEditUser(null)}
                refreshUsers={getUsersData}
                AccountsData={AccountsData}
            />
            <Createnewuser
                visible={createOpen}
                onClose={() => setCreateOpen(false)}
                refreshUsers={getUsersData}
                AccountsData={AccountsData}
            />
        </div>
    );
};
export default UsersTab;