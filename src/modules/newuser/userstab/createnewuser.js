"use client";
import { useSelector } from "react-redux";
import React, { useState, useEffect, useRef } from "react";
import { Drawer, Button, Modal, Form, Input, Select, message, Popover, Tooltip, Grid } from "antd";
import { CloseOutlined, PlusOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { FaTrashCan } from "react-icons/fa6";
import axios from "axios";

// change these to match your routes
const CREATE_USER_API = "/api/newuser/createuser";
const CHECK_EMAIL_API = "/api/newuser/checkemail"; // expects { exists: true | false }

const ALL_ROLES = ["Media_Buyer", "Special_User", "Network_Partner", "Revenue_Partner", "Admin", "Manager"];

const clean = (value) => String(value ?? "").trim();
const isAll = (value) => clean(value).toLowerCase() === "all";

// Revenue_Partner stores "FB_Mnet" as "Mnet"
const toKey = (network, role) =>
    role === "Revenue_Partner" ? clean(network).split("_")[1] ?? clean(network) : clean(network);
const sameNetwork = (a, b, role) => toKey(a, role) === toKey(b, role);
const { useBreakpoint } = Grid;
const Createnewuser = ({ visible, onClose, refreshUsers, AccountsData }) => {
    const screens = useBreakpoint();
    const theme = useSelector((state) => state.theme.mode);
    const [form] = Form.useForm();
    const role = Form.useWatch("role", form);
    const [mounted, setMounted] = useState(false);
    const [modal, modalHolder] = Modal.useModal();
    const [messageApi, messageHolder] = message.useMessage();
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const [projects, setProjects] = useState([]); // [{ id, network, inputs: [] }]
    const nextId = useRef(0);

    const isDark = theme === "dark";
    const networks = [...new Set((AccountsData || []).map((item) => clean(item.Network)).filter(Boolean))];

    const newProject = (network = "", inputs = [""]) => ({ id: nextId.current++, network, inputs });

    const notify = (type, content) =>
        messageApi.open({ type, content, className: isDark ? "dark-message" : "" });

    const confirm = (content, onOk) =>
        modal.confirm({
            title: "Confirmation",
            content,
            className: isDark ? "custom-confirm-dark" : "custom-confirm-light",
            onOk,
        });

    // Start with an empty form every time the drawer opens
    useEffect(() => {
        if (!visible) return;

        form.resetFields();
        setProjects([]);
    }, [visible]);

    const getAvailableAccounts = ({ network, inputs }) => {
        if (!network || inputs.some(isAll)) return [];

        const added = new Set(inputs.map(clean));

        const matches = (AccountsData || [])
            .filter((item) => sameNetwork(item.Network, network, role))
            .map((item) => clean(item.accountNumber))
            .filter((account) => !added.has(account));

        return [...new Set(matches)];
    };

    const updateProject = (id, changes) =>
        setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...changes } : p)));

    const removeProject = (id) => {
        const remove = () => setProjects((prev) => prev.filter((p) => p.id !== id));
        confirm("Are you sure you want to delete this Network?", remove);
    };

    const removeInput = (id, index) => {
        const remove = () =>
            setProjects((prev) =>
                prev.map((p) => (p.id === id ? { ...p, inputs: p.inputs.filter((_, i) => i !== index) } : p))
            );
        confirm("Are you sure you want to delete this Account?", remove);
    };

    const validateProjects = (selectedRole) => {
        if (selectedRole !== "Admin" && projects.length === 0) {
            return "Please select at least one project";
        }

        const usedNetworks = new Set();

        for (const project of projects) {
            const network = clean(project.network);
            if (!network) return "Please select a network for all accounts";

            const key = toKey(network, selectedRole);
            if (usedNetworks.has(key)) return `${key} is added more than once`;
            usedNetworks.add(key);

            const ids = project.inputs.map(clean);
            if (ids.some((id) => !id)) return "Account ID cannot be empty";
            if (ids.some(isAll) && ids.length > 1) return `Use either "All" or account IDs in ${network}`;

            const seen = new Set();

            for (const id of ids) {
                if (seen.has(id)) return `Account ${id} is added more than once in ${network}`;
                seen.add(id);

                if (isAll(id)) continue;

                const matches = (AccountsData || []).filter((item) => clean(item.accountNumber) === id);
                if (matches.some((item) => sameNetwork(item.Network, network, selectedRole))) continue;
                if (matches.length) return `Account ${id} already exists in network ${clean(matches[0].Network)}`;
                return `Account ${id} is not in your accounts list`;
            }
        }

        return null;
    };

    const checkEmail = async (_, value) => {
        const email = clean(value);
        if (!email) return;

        let exists;
        try {
            const res = await axios.patch(CHECK_EMAIL_API, { email });
            exists = res.data?.exists;
        } catch (err) {
            exists = undefined;
        }

        // only an explicit "false" lets the form submit
        if (exists === false) return;

        const errorText = exists ? "This email already exists" : "Could not verify the email. Please try again.";
        notify("error", errorText);
        throw new Error(errorText);
    };

    const saveUser = async (formattedData) => {
        setSubmitting(true);
        try {
            await axios.post(CREATE_USER_API, { formattedData });
            notify("success", "User created successfully");
            refreshUsers?.();
            onClose();
        } catch (err) {
            notify("error", err.response?.data?.error || err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const submitForm = (values) => {
        const errorText = validateProjects(values.role);

        if (errorText) {
            notify("error", errorText);
            return;
        }

        const adAccounts = Object.fromEntries(
            projects.map((p) => [toKey(p.network, values.role), p.inputs.map(clean)])
        );

        const formattedData = {
            userName: clean(values.userName),
            email: clean(values.email),
            gender: clean(values.gender),
            role: values.role,
            adAccounts: projects.length ? adAccounts : {},
        };

        confirm(
            "Are you sure you want to create a new user?",
            () => saveUser(formattedData)
        );
    };

    const inputClass = isDark ? "custom-input-dark" : "custom-input-light";
    const inputStyle = { backgroundColor: isDark ? "#555" : "#fff", color: isDark ? "#fff" : "#000", height: 28, fontSize: 12 };
    const dropdownClass = { popup: { root: isDark ? "custom-dropdown" : "" } };
    const greenButton = { border: "none", backgroundColor: "#91C25F", color: "black", fontWeight: 600, fontSize: 12, height: 28 };
    const iconColor = { color: isDark ? "#fff" : "#000" };

    // `container` is antd 6, `body` is antd 5
    const popupStyle = {
        background: isDark ? "#1f1f1f" : "#fff",
        color: isDark ? "#fff" : "#000",
        border: isDark ? "1px solid #444" : "1px solid #ddd",
    };
    const popupStyles = { container: popupStyle, body: popupStyle };

    const usedKeys = projects.map((p) => toKey(p.network, role));
    if (!mounted) return null;

    return (
        <>
            {messageHolder}
            <Drawer
                title="Create a new user"
                size={screens.md ? "50%" : "98%"}
                open={visible}
                onClose={() => onClose()}
                closeIcon={<CloseOutlined style={{ color: isDark ? "#fff" : "#000" }} />}
                forceRender
                style={{ backgroundColor: isDark ? "#333" : "#fff", color: isDark ? "#fff" : "#000" }}
            >
                {modalHolder}
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={submitForm}
                    className={isDark ? "form-dark" : "form-light"}
                >
                    <Form.Item
                        label="User Name"
                        name="userName"
                        rules={[{ required: true, whitespace: true, message: "Please input the UserName!" }]}
                    >
                        <Input autoComplete="off" placeholder="Enter User Name" className={inputClass} style={inputStyle} />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        validateTrigger="onSubmit"
                        validateFirst
                        rules={[
                            { required: true, message: "Please input the email!" },
                            { type: "email", message: "Please enter a valid email" },
                            { validator: checkEmail },
                        ]}
                    >
                        <Input autoComplete="off" placeholder="Enter User Email" className={inputClass} style={inputStyle} />
                    </Form.Item>
                    <Form.Item label="Gender" name="gender" rules={[{ required: true, message: "Please select the gender!" }]}>
                        <Select
                            placeholder="Select a gender"
                            style={{ height: 28, fontSize: 12 }}
                            // className={isDark ? "custom-select-dark" : ""}
                            className={`${theme === "dark" ? "dark-theme" : "light-theme"} green-border-select margin-bottom-items`}
                            classNames={dropdownClass}
                            options={["Male", "Female"].map((value) => ({ value, label: value }))}
                        />
                    </Form.Item>

                    <Form.Item label="Role" name="role" rules={[{ required: true, message: "Please select the role!" }]}>
                        <Select
                            placeholder="Select a role"
                            style={{ height: 28, fontSize: 12 }}
                            // className={isDark ? "custom-select-dark" : ""}
                            className={`${theme === "dark" ? "dark-theme" : "light-theme"} green-border-select margin-bottom-items`}
                            classNames={dropdownClass}
                            options={ALL_ROLES.map((value) => ({ value, label: value }))}
                        />
                    </Form.Item>

                    <Form.Item label="Ad Accounts">
                        {projects.map((project) => (
                            <div key={project.id} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 2 }}>
                                <Select
                                    placeholder="Select a network"
                                    style={{ width: 140, flexShrink: 0, height: 25, fontSize: 12 }}
                                    // classNames={dropdownClass}
                                    classNames={{
                                        popup: {
                                            root: theme === "dark" ? "custom-dropdown" : "",
                                        },
                                    }}
                                    className={`${theme === "dark" ? "dark-theme" : "light-theme"} green-border-select margin-bottom-items`}
                                    value={project.network || undefined}
                                    onChange={(network) => updateProject(project.id, { network })}
                                    options={networks
                                        .filter((n) => sameNetwork(n, project.network, role) || !usedKeys.includes(toKey(n, role)))
                                        .map((n) => ({ value: n, label: n }))}
                                />

                                <div style={{ flex: 1 }}>
                                    {project.inputs.map((input, index) => (
                                        <div key={index} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                            <Popover
                                                placement="right"
                                                styles={popupStyles}
                                                title={<span style={iconColor}>Accounts in {project.network}</span>}
                                                // content={
                                                //     <div style={{ maxHeight: 200, overflowY: "auto", ...iconColor }}>
                                                //         {getAccountsForNetwork(project.network).map((acc) => (
                                                //             <div key={acc}>{acc}</div>
                                                //         ))}
                                                //     </div>
                                                // }
                                                content={
                                                    <div style={{ maxHeight: 200, overflowY: "auto", ...iconColor }}>
                                                        {getAvailableAccounts(project).length > 0 ? (
                                                            getAvailableAccounts(project).map((acc) => <div key={acc}>{acc}</div>)
                                                        ) : (
                                                            <div>No more accounts to add</div>
                                                        )}
                                                    </div>
                                                }
                                            >
                                                <Input
                                                    value={input}
                                                    placeholder="Enter Account ID"
                                                    className={inputClass}
                                                    style={{ ...inputStyle, flex: 1, height: 25 }}
                                                    onChange={(e) =>
                                                        updateProject(project.id, {
                                                            inputs: project.inputs.map((v, i) => (i === index ? e.target.value : v)),
                                                        })
                                                    }
                                                />
                                            </Popover>

                                            {/* only one input: this icon removes the whole network */}
                                            {project.inputs.length === 1 && (
                                                <FaTrashCan
                                                    style={{ cursor: "pointer", color: "#EC7117", fontSize: 13 }}
                                                    onClick={() => removeProject(project.id)}
                                                />
                                            )}

                                            {/* extra inputs: this icon removes that account only */}
                                            {project.inputs.length > 1 && index !== 0 && (
                                                <FaTrashCan
                                                    style={{ cursor: "pointer", color: "#EC7117", fontSize: 13 }}
                                                    onClick={() => removeInput(project.id, index)}
                                                />
                                            )}

                                            {index === project.inputs.length - 1 &&
                                                (isAll(input) ? (
                                                    <Tooltip
                                                        title="'All' includes every account. You cannot add another Account ID"
                                                        styles={{
                                                            container: {
                                                                backgroundColor: theme === "dark" ? "#2b2b2b" : "#ffffff",
                                                                color: theme === "dark" ? "#ffffff" : "#000000",
                                                            },
                                                        }}
                                                    >
                                                        <InfoCircleOutlined style={{ color: "#1890ff", fontSize: 13 }} />
                                                    </Tooltip>
                                                ) : (
                                                    <PlusOutlined
                                                        style={{ cursor: "pointer", ...iconColor }}
                                                        onClick={() => updateProject(project.id, { inputs: [...project.inputs, ""] })}
                                                    />
                                                ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <Button
                            type="dashed"
                            style={greenButton}
                            icon={<PlusOutlined className="black-icon" />}
                            disabled={projects.length >= networks.length}
                            onClick={() => setProjects((prev) => [...prev, newProject()])}
                        >
                            Add Project
                        </Button>
                    </Form.Item>

                    <Form.Item>
                        <Button style={greenButton} htmlType="submit" loading={submitting}>
                            Submit
                        </Button>
                    </Form.Item>
                </Form>
            </Drawer>
        </>
    );
};

export default Createnewuser;