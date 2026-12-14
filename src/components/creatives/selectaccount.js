"use client";

import { Select } from "antd";
import {
    CheckCircleFilled,
    CloseCircleFilled,
} from "@ant-design/icons";

export default function SelectAccountSingle({
    accounts = [],
    value,
    onChange,
    disabled = false,
    theme,
}) {
    const options = accounts.map((account) => ({
        value: account.accountNumber,
        accountname: account.accountName,
        label: (
            // <div
            //     style={{
            //         display: "flex",
            //         justifyContent: "space-between",
            //         alignItems: "center",
            //         width: "100%",
            //         padding: "5px 0",
            //     }}
            // >
            //     <div
            //         style={{
            //             display: "flex",
            //             flexDirection: "column",
            //             maxWidth: "75%",
            //         }}
            //     >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "2px 0",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <span
                        className="account-number"
                        style={{
                            fontWeight: 600,
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",
                        }}
                    >
                        {account.accountNumber}
                    </span>

                    <span
                        className="account-name"
                        style={{
                            fontSize: 12,
                            // overflow: "hidden",
                            whiteSpace: "normal",
                            wordBreak: "break-word",
                            textOverflow: "ellipsis",
                        }}
                    >
                        {account.accountName}
                    </span>
                </div>

                {account.status === "Active" ? (
                    <CheckCircleFilled
                        style={{
                            color: "#91C25F",
                            fontSize: 15,
                        }}
                    />
                ) : (
                    <CloseCircleFilled
                        style={{
                            color: "#EC7117",
                            fontSize: 15,
                        }}
                    />
                )}
            </div>
        ),
    }));

    return (
        <Select
            showSearch={{
                filterOption: (input, option) => {
                    const search = input.toLowerCase();
                    const accountNumber = option?.value?.toString().toLowerCase() || "";
                    const accountName = option?.accountname?.toString().toLowerCase() || "";

                    return accountNumber.includes(search) || accountName.includes(search);
                },
            }}
            virtual={false}
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder="Select Account"
            optionLabelProp="value"
            options={options}
            style={{
                width: "100%",
                height: "82%",
                background: theme === "dark" ? "#333" : "#fff",
                color: theme === "dark" ? "#fff" : "#333",
                fontSize: 12,
            }}
            className={
                theme === "dark"
                    ? `account-select-dark green-border-select `
                    : `account-select-light green-border-select `
            }

            classNames={{
                popup: {
                    root: theme === "dark"
                        ? "account-dropdown-dark"
                        : "account-dropdown-light",
                    listItem: {
                        height: "auto",
                        minHeight: 0,
                        padding: "4px 10px",
                    },
                },
            }}

            // filterOption={(input, option) => {
            //     const accountNumber =
            //         option?.value?.toString().toLowerCase() || "";

            //     const accountName =
            //         option?.accountname?.toString().toLowerCase() || "";

            //     return (
            //         accountNumber.includes(input.toLowerCase()) ||
            //         accountName.includes(input.toLowerCase())
            //     );
            // }}

            notFoundContent="No Accounts"
        />
    );
}