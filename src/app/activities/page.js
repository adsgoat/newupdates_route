import UserTable from "../../modules/activities/page"
import MainLayout from "@/layouts/MainLayout";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import getRedisClient from "@/lib/redis";
import { App } from "antd";
export default async function ActivitiesPageLayout({ searchParams }) {
    const { network, accountNumber, time, startDate, endDate, accountName } = await searchParams;
    const dataFromDashboard = {
        network: network,
        accountNumber: accountNumber ? [accountNumber] : null,
        time: time,
        startDate: startDate,
        endDate: endDate,
        accountName: accountName
    }
    const client = await getRedisClient();
    const email = await getSessionEmailByAuth();
    // const token = (await cookies()).get("auth_token")?.value;
    const stringuserData = await client.get(`userData_${email}`);
    const reportsCache = await client.get(`report_cache_${email}`)
    const stringuserDetails = await client.get(`userdetails_${email}`);
    const userData = JSON.parse(stringuserData);
    const userdetails = JSON.parse(stringuserDetails);
    return (
        <MainLayout>
            <App>
                <UserTable />
                {/* <div>
            Activities
        </div> */}
                {/* <ReportsPage
          userData={userData}
          cache={JSON.parse(reportsCache)}
          userdetails={userdetails}
          dataFromDashboard={dataFromDashboard}
        /> */}
            </App>
        </MainLayout>
    );
}